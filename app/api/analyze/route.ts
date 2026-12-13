import type { RepoProfile } from "@/lib/mock"

const INVALID_URL =
  "Please enter a valid public GitHub repository URL (https://github.com/owner/repo)."
const NOT_FOUND =
  "Repository not found. If this repository is private, only public GitHub repositories can be analyzed."
const PRIVATE =
  "This repository is private. Only public GitHub repositories can be analyzed."
const RATE_LIMIT =
  "GitHub rate limit reached. Please wait a few minutes and try again."

const README_LIMIT = 6000

class AnalyzeError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "AnalyzeError"
    this.status = status
  }
}

type GitHubRepo = {
  name?: string
  description?: string | null
  private?: boolean
  stargazers_count?: number
  language?: string | null
  html_url?: string
  message?: string
}

type ContentItem = {
  name?: string
  type?: string
}

function errorJson(message: string, status: number) {
  return Response.json({ error: message }, { status })
}

function parseRepoUrl(input: unknown): { owner: string; repo: string } | null {
  if (typeof input !== "string") return null
  const trimmed = input.trim()
  if (!trimmed || trimmed.length > 500) return null

  let parsed: URL
  try {
    parsed = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`)
  } catch {
    return null
  }

  if (parsed.username || parsed.password) return null

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "")
  if (host !== "github.com") return null

  const parts = parsed.pathname.split("/").filter(Boolean)
  if (parts.length < 2) return null

  const owner = safeDecode(parts[0])
  const repo = safeDecode(parts[1])?.replace(/\.git$/i, "")
  if (!owner || !repo || !isGitHubName(owner) || !isGitHubName(repo)) return null

  return { owner, repo }
}

function safeDecode(value: string): string | null {
  try {
    return decodeURIComponent(value)
  } catch {
    return null
  }
}

function isGitHubName(value: string): boolean {
  return /^[A-Za-z0-9_.-]+$/.test(value) && value !== "." && value !== ".."
}

async function github(
  path: string,
  accept = "application/vnd.github+json"
): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`https://api.github.com${path}`, {
      headers: {
        Accept: accept,
        "User-Agent": "repospark",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      cache: "no-store",
    })
  } catch {
    throw new AnalyzeError("Could not reach GitHub. Please try again.", 502)
  }

  if (response.status === 403 || response.status === 429) {
    const message = await errorMessage(response)
    if (
      response.status === 429 ||
      response.headers.get("x-ratelimit-remaining") === "0" ||
      /rate limit/i.test(message)
    ) {
      throw new AnalyzeError(RATE_LIMIT, 429)
    }
    if (/private/i.test(message)) {
      throw new AnalyzeError(PRIVATE, 403)
    }
    throw new AnalyzeError("GitHub refused the request. Please try again.", response.status)
  }

  return response
}

async function errorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown }
    return typeof body.message === "string" ? body.message : ""
  } catch {
    return ""
  }
}

function languageNames(data: unknown, mainLanguage: string | null): string[] {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return mainLanguage ? [mainLanguage] : []
  }

  const names = Object.entries(data as Record<string, unknown>)
    .filter((entry): entry is [string, number] => typeof entry[1] === "number")
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name)

  if (names.length > 0) return names
  return mainLanguage ? [mainLanguage] : []
}

function dependencyNames(packageJson: string): string[] {
  try {
    const parsed = JSON.parse(packageJson) as {
      dependencies?: Record<string, unknown>
      devDependencies?: Record<string, unknown>
    }
    const names = [
      ...Object.keys(parsed.dependencies ?? {}),
      ...Object.keys(parsed.devDependencies ?? {}),
    ]
    return [...new Set(names)]
  } catch {
    return []
  }
}

function folderEntries(data: unknown): string[] {
  if (!Array.isArray(data)) return []
  return data.flatMap((item: ContentItem) => {
    if (!item || typeof item.name !== "string" || !item.name) return []
    return [item.type === "dir" ? `${item.name}/` : item.name]
  })
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return errorJson(INVALID_URL, 400)
  }

  const repoUrl =
    body && typeof body === "object" && "repoUrl" in body
      ? (body as { repoUrl?: unknown }).repoUrl
      : undefined
  const parsed = parseRepoUrl(repoUrl)
  if (!parsed) return errorJson(INVALID_URL, 400)

  const { owner, repo } = parsed
  const base = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`

  try {
    const repoResponse = await github(base)
    if (repoResponse.status === 404) return errorJson(NOT_FOUND, 404)
    if (!repoResponse.ok) {
      return errorJson("Could not load this repository from GitHub. Please try again.", 502)
    }

    const repoData = (await repoResponse.json()) as GitHubRepo
    if (repoData.private) return errorJson(PRIVATE, 403)
    if (!repoData.name) return errorJson(NOT_FOUND, 404)

    const [languagesResponse, readmeResponse, contentsResponse, packageResponse] =
      await Promise.all([
        github(`${base}/languages`),
        github(`${base}/readme`, "application/vnd.github.raw"),
        github(`${base}/contents`),
        github(`${base}/contents/package.json`, "application/vnd.github.raw"),
      ])

    const mainLanguage = repoData.language ?? null
    let languages: string[] = mainLanguage ? [mainLanguage] : []
    if (languagesResponse.ok) {
      languages = languageNames(await languagesResponse.json(), mainLanguage)
    } else if (languagesResponse.status !== 404) {
      return errorJson("Could not load this repository from GitHub. Please try again.", 502)
    }

    let readmeSummary = "No README found."
    if (readmeResponse.ok) {
      const readme = await readmeResponse.text()
      const trimmed = readme.trim()
      readmeSummary = trimmed
        ? trimmed.length > README_LIMIT
          ? `${trimmed.slice(0, README_LIMIT).trimEnd()}…`
          : trimmed
        : "No README found."
    } else if (readmeResponse.status !== 404) {
      return errorJson("Could not load this repository from GitHub. Please try again.", 502)
    }

    let structure: string[] = []
    if (contentsResponse.ok) {
      structure = folderEntries(await contentsResponse.json())
    } else if (contentsResponse.status !== 404) {
      return errorJson("Could not load this repository from GitHub. Please try again.", 502)
    }

    let dependencies: string[] = []
    if (packageResponse.ok) {
      dependencies = dependencyNames(await packageResponse.text())
    } else if (packageResponse.status !== 404) {
      return errorJson("Could not load this repository from GitHub. Please try again.", 502)
    }

    const profile: RepoProfile = {
      name: repoData.name,
      url: repoData.html_url ?? `https://github.com/${owner}/${repo}`,
      description: repoData.description?.trim() || "No description provided.",
      languages,
      dependencies,
      readmeSummary,
      stars: repoData.stargazers_count ?? 0,
      mainLanguage,
      structure,
    }

    return Response.json(profile)
  } catch (error) {
    if (error instanceof AnalyzeError) return errorJson(error.message, error.status)
    return errorJson("Could not analyze this repository. Please try again.", 500)
  }
}
