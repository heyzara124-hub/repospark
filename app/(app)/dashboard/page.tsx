"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  Clock,
  FolderGit2,
  GitBranch,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  analyzeRepo,
  listProjects,
  type Project,
  type RepoProfile,
} from "@/lib/mock"

export default function DashboardPage() {
  const [url, setUrl] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [profile, setProfile] = useState<RepoProfile | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [loadingProjects, setLoadingProjects] = useState(true)

  // Load the past projects once when the page opens.
  useEffect(() => {
    let active = true
    listProjects()
      .then((data) => {
        if (active) {
          setProjects(data)
          setLoadingProjects(false)
        }
      })
      .catch(() => {
        if (active) setLoadingProjects(false)
      })
    return () => {
      active = false
    }
  }, [])

  async function handleAnalyze(e?: React.FormEvent) {
    if (e) e.preventDefault()
    setError("")
    setProfile(null)

    const trimmed = url.trim()
    if (!trimmed) {
      setError("Please enter a GitHub repository link.")
      return
    }

    if (!trimmed.includes("github.com/")) {
      setError("Please enter a valid GitHub repository link (e.g. https://github.com/username/repository).")
      return
    }

    setLoading(true)
    try {
      const result = await analyzeRepo(trimmed)
      setProfile(result)
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Failed to analyze the repository. Please check the URL and try again."
      )
    } finally {
      setLoading(false)
    }
  }

  function handleSelectPastProject(projectUrl: string) {
    setUrl(projectUrl)
    setError("")
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 pb-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Paste a public GitHub repository link to begin generating content.
        </p>
      </div>

      {/* Repo URL form */}
      <div className="flex flex-col gap-3">
        <form onSubmit={handleAnalyze} className="flex flex-col gap-2.5 sm:flex-row">
          <Input
            value={url}
            onChange={(e) => {
              setUrl(e.target.value)
              if (error) setError("")
            }}
            placeholder="https://github.com/username/repository"
            aria-label="GitHub repository URL"
            className="h-10 text-sm"
            disabled={loading}
          />
          <Button type="submit" disabled={loading} className="h-10 shrink-0 px-5">
            {loading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" /> Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="mr-1.5 size-4" /> Analyze repo
              </>
            )}
          </Button>
        </form>

        {error && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-xs text-destructive motion-safe:animate-in motion-safe:fade-in"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleAnalyze()}
              className="h-7 text-xs text-destructive hover:bg-destructive/20 hover:text-destructive"
            >
              <RefreshCw className="mr-1 size-3" /> Retry
            </Button>
          </div>
        )}
      </div>

      {/* Result of the Repo Analyzer */}
      {profile && (
        <Card className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 shadow-md border-primary/30">
          <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
            <div>
              <div className="flex items-center gap-2">
                <GitBranch className="size-4 text-primary" />
                <CardTitle className="text-lg font-semibold">{profile.name}</CardTitle>
              </div>
              <p className="mt-1 font-mono text-xs text-muted-foreground truncate max-w-md">
                {profile.url}
              </p>
            </div>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              Analysis Ready
            </span>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm">
            <p className="text-muted-foreground">{profile.description}</p>
            
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg border bg-muted/30 p-2.5">
                <span className="text-xs font-medium text-muted-foreground">Languages</span>
                <p className="mt-0.5 font-medium">{profile.languages.join(", ")}</p>
              </div>
              <div className="rounded-lg border bg-muted/30 p-2.5">
                <span className="text-xs font-medium text-muted-foreground">Dependencies</span>
                <p className="mt-0.5 font-medium">{profile.dependencies.join(", ")}</p>
              </div>
            </div>

            <div className="rounded-lg border bg-muted/30 p-2.5">
              <span className="text-xs font-medium text-muted-foreground">README Summary</span>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {profile.readmeSummary}
              </p>
            </div>

            <div className="pt-2">
              <Button asChild className="h-10 px-5">
                <Link href={`/dashboard/pipeline?repo=${encodeURIComponent(profile.url)}`}>
                  Generate content pipeline <ArrowRight className="ml-1.5 size-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Past projects */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Past projects</h2>
          <span className="text-xs text-muted-foreground">
            {!loadingProjects && `${projects.length} repositories`}
          </span>
        </div>

        {loadingProjects ? (
          <div className="flex items-center justify-center rounded-xl border border-dashed py-10 text-muted-foreground">
            <Loader2 className="size-5 animate-spin mr-2 text-primary" />
            <span className="text-sm">Loading projects...</span>
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center text-muted-foreground">
            <FolderGit2 className="size-8 text-muted-foreground/60 mb-2" />
            <p className="text-sm font-medium">No past projects found</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm">
              Enter a GitHub repository URL above to analyze and generate your first campaign.
            </p>
          </div>
        ) : (
          projects.map((project) => (
            <Card
              key={project.id}
              className="transition-colors hover:border-primary/50 cursor-pointer"
              onClick={() => handleSelectPastProject(project.url)}
              role="button"
              tabIndex={0}
              aria-label={`Select project ${project.name}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  handleSelectPastProject(project.url)
                }
              }}
            >
              <CardContent className="flex items-center justify-between gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium">{project.name}</p>
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground hidden sm:inline">
                      demo
                    </span>
                  </div>
                  <p className="truncate text-xs text-muted-foreground font-mono mt-0.5">
                    {project.url}
                  </p>
                </div>
                <div className="shrink-0 text-right text-xs">
                  <span className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-accent-foreground font-medium">
                    {project.status}
                  </span>
                  <div className="mt-1 flex items-center justify-end gap-1 text-muted-foreground">
                    <Clock className="size-3" />
                    <span>{project.updated}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
