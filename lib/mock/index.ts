// Most agents still return hardcoded data. Repo Analyzer calls /api/analyze.

export type RepoProfile = {
    name: string
    url: string
    description: string
    languages: string[]
    dependencies: string[]
    readmeSummary: string
    stars?: number
    mainLanguage?: string | null
    structure?: string[]
  }
  
  export type Captions = { linkedin: string; devto: string }
  
  export type Claim = { text: string; supported: boolean; evidence?: string }
  
  export type VideoTheme = { id: string; name: string; description: string }

  export type VideoScene = {
    id: string
    title: string
    duration: string
    startTime: number
    endTime: number
    description: string
  }

  export function getDefaultScenes(projectName = "weather-app"): VideoScene[] {
    return [
      {
        id: "intro",
        title: "Intro",
        duration: "0:00 - 0:06",
        startTime: 0,
        endTime: 6,
        description: `Project title (${projectName}), hook, and initial problem statement.`,
      },
      {
        id: "stack",
        title: "Tech stack",
        duration: "0:06 - 0:14",
        startTime: 6,
        endTime: 14,
        description: "Architecture breakdown, language badges, and core dependencies.",
      },
      {
        id: "features",
        title: "Features",
        duration: "0:14 - 0:24",
        startTime: 14,
        endTime: 24,
        description: "Live dashboard demonstration and evidence-backed claims.",
      },
      {
        id: "outro",
        title: "Outro",
        duration: "0:24 - 0:30",
        startTime: 24,
        endTime: 30,
        description: "Final recap and direct call to action to star the GitHub repository.",
      },
    ]
  }
  
  export type Project = {
    id: string
    name: string
    url: string
    status: "Draft ready" | "Needs review" | "Published"
    updated: string
  }
  
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
  
  // Sample profile for review and video pages when no real analysis is saved.
  // That demo URL is not a public GitHub repository.
  export function demoRepoProfile(): RepoProfile {
    return {
      name: "weather-app",
      url: "https://github.com/demo/weather-app",
      description: "A web app that helps developers share their projects.",
      languages: ["TypeScript", "CSS"],
      dependencies: ["next", "react", "tailwindcss", "supabase-js"],
      readmeSummary:
        "Explains setup, main features, and how to run the project locally.",
    }
  }

  // Agent 1: Repo Analyzer
  export async function analyzeRepo(url: string): Promise<RepoProfile> {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repoUrl: url }),
    })

    let payload: unknown
    try {
      payload = await response.json()
    } catch {
      throw new Error("Failed to analyze the repository. Please try again.")
    }

    if (!response.ok) {
      const message =
        payload &&
        typeof payload === "object" &&
        "error" in payload &&
        typeof payload.error === "string"
          ? payload.error
          : "Failed to analyze the repository. Please try again."
      throw new Error(message)
    }

    if (!isRepoProfile(payload)) {
      throw new Error("Failed to analyze the repository. Please try again.")
    }

    return payload
  }

  function isRepoProfile(value: unknown): value is RepoProfile {
    if (!value || typeof value !== "object") return false
    const profile = value as Record<string, unknown>
    return (
      typeof profile.name === "string" &&
      typeof profile.url === "string" &&
      typeof profile.description === "string" &&
      Array.isArray(profile.languages) &&
      Array.isArray(profile.dependencies) &&
      typeof profile.readmeSummary === "string"
    )
  }
  
  // Agent 2: Content Generator
  export async function generateCaptions(profile: RepoProfile): Promise<Captions> {
    await wait(1500)
    return {
      linkedin: `I just built ${profile.name}! It is written in ${profile.languages.join(
        " and "
      )} and helps developers share their work. Check it out on GitHub.`,
      devto: `# Building ${profile.name}\n\nIn this post I walk through how ${profile.name} works, the stack I used (${profile.dependencies.join(
        ", "
      )}), and what I learned along the way.`,
    }
  }
  
  // Agent 4: Suggestion Agent
  export async function suggestThemes(): Promise<VideoTheme[]> {
    await wait(800)
    return [
      {
        id: "clean",
        name: "Clean Demo",
        description: "Bright, minimal screens with short captions.",
      },
      {
        id: "dev",
        name: "Developer Focus",
        description: "Dark code-style visuals with the tech stack highlighted.",
      },
    ]
  }
  
  // Agent 5: Checker Agent
  export async function checkClaims(captions: Captions): Promise<Claim[]> {
    void captions
    await wait(1200)
    return [
      { text: "Written in TypeScript", supported: true, evidence: "package.json" },
      { text: "Uses Supabase for auth", supported: true, evidence: "package.json" },
      { text: "Supports Docker deployment", supported: false },
    ]
  }
  
  // Agent 7: Publishing Agent
  export async function publish(
    platform: "linkedin" | "devto"
  ): Promise<{ ok: boolean; url: string }> {
    await wait(1500)
    return { ok: true, url: `https://example.com/${platform}/post-123` }
  }
  
  // Past projects shown on the dashboard
  export async function listProjects(): Promise<Project[]> {
    await wait(500)
    return [
      {
        id: "1",
        name: "weather-app",
        url: "https://github.com/demo/weather-app",
        status: "Published",
        updated: "2 days ago",
      },
      {
        id: "2",
        name: "chat-bot",
        url: "https://github.com/demo/chat-bot",
        status: "Needs review",
        updated: "Yesterday",
      },
      {
        id: "3",
        name: "portfolio-site",
        url: "https://github.com/demo/portfolio-site",
        status: "Draft ready",
        updated: "Today",
      },
    ]
  }