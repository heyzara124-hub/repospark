"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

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

  // Load the past projects once when the page opens.
  useEffect(() => {
    listProjects().then(setProjects)
  }, [])

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setProfile(null)

    if (!url.includes("github.com/")) {
      setError("Please enter a valid GitHub repository link.")
      return
    }

    setLoading(true)
    const result = await analyzeRepo(url)
    setProfile(result)
    setLoading(false)
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Paste a GitHub repository link to start.
        </p>
      </div>

      {/* Repo URL form */}
      <form onSubmit={handleAnalyze} className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://github.com/username/repository"
        />
        <Button type="submit" disabled={loading}>
          {loading ? "Analyzing..." : "Analyze repo"}
        </Button>
      </form>
      {error && <p className="-mt-6 text-sm text-destructive">{error}</p>}

      {/* Result of the (fake) Repo Analyzer */}
      {profile && (
        <Card className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500">
          <CardHeader>
            <CardTitle>{profile.name}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <p>{profile.description}</p>
            <p>
              <span className="text-muted-foreground">Languages: </span>
              {profile.languages.join(", ")}
            </p>
            <p>
              <span className="text-muted-foreground">Dependencies: </span>
              {profile.dependencies.join(", ")}
            </p>
            <p>
              <span className="text-muted-foreground">README: </span>
              {profile.readmeSummary}
            </p>
            <div>
            <Button asChild size="sm">
  <Link href={`/dashboard/pipeline?repo=${encodeURIComponent(profile.url)}`}>
    Generate content
  </Link>
</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Past projects */}
      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">Past projects</h2>
        {projects.length === 0 ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : (
          projects.map((project) => (
            <Card
  key={project.id}
  className="transition-colors hover:border-primary/50"
>
              <CardContent className="flex items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">{project.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {project.url}
                  </p>
                </div>
                <div className="shrink-0 text-right text-xs">
                  <p className="rounded-full bg-accent px-2 py-0.5 text-accent-foreground">
                    {project.status}
                  </p>
                  <p className="mt-1 text-muted-foreground">{project.updated}</p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}