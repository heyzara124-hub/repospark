"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Check, Circle, Clock, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import {
  analyzeRepo,
  checkClaims,
  generateCaptions,
  suggestThemes,
  type Captions,
  type RepoProfile,
  type VideoTheme,
} from "@/lib/mock"

type Status = "pending" | "running" | "waiting" | "done"

// The 7 stages from the proposal, in order (index 0 to 6).
const stageNames = [
  "Repo Analyzer",
  "Content Generation",
  "Remotion (video)",
  "Suggestion (themes)",
  "Checker",
  "Human Review",
  "Publishing",
]

const statusText: Record<Status, string> = {
  pending: "Waiting to start",
  running: "Running...",
  waiting: "Waiting for you",
  done: "Done",
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function StatusIcon({ status }: { status: Status }) {
  if (status === "done") return <Check className="size-4 text-primary" />
  if (status === "running")
    return <Loader2 className="size-4 animate-spin text-primary" />
  if (status === "waiting") return <Clock className="size-4 text-primary" />
  return <Circle className="size-4 text-muted-foreground" />
}

function PipelineView() {
  const repo = useSearchParams().get("repo") ?? ""
  const [statuses, setStatuses] = useState<Status[]>(
    stageNames.map(() => "pending")
  )
  const [themes, setThemes] = useState<VideoTheme[]>([])
  const [chosen, setChosen] = useState<string | null>(null)

  // Keeps results between steps without re-rendering the page.
  const data = useRef<{ profile?: RepoProfile; captions?: Captions }>({})
  // Stops the pipeline from starting twice in development mode.
  const started = useRef(false)

  function setStatus(index: number, status: Status) {
    setStatuses((prev) => prev.map((s, i) => (i === index ? status : s)))
  }

  // Stages 1 to 4 start automatically when the page opens.
  useEffect(() => {
    if (started.current || !repo) return
    started.current = true

    async function run() {
      setStatus(0, "running")
      data.current.profile = await analyzeRepo(repo)
      setStatus(0, "done")

      setStatus(1, "running")
      data.current.captions = await generateCaptions(data.current.profile)
      setStatus(1, "done")

      // Video capture and theme suggestions run side by side.
      setStatus(2, "running")
      setStatus(3, "running")
      const [suggested] = await Promise.all([suggestThemes(), wait(2000)])
      setThemes(suggested)
      setStatus(3, "done")
      setStatus(2, "waiting") // the video needs a theme before it renders
    }
    run()
  }, [repo])

  // Runs after the user clicks a theme card.
  async function handleChoose(theme: VideoTheme) {
    setChosen(theme.id)

    setStatus(2, "running")
    await wait(2000) // pretend to render the video
    setStatus(2, "done")

    setStatus(4, "running")
    const claims = await checkClaims(data.current.captions!)
    setStatus(4, "done")

    // Save everything so the review page can read it later.
    try {
      sessionStorage.setItem(
        "repospark-session",
        JSON.stringify({ ...data.current, claims, theme })
      )
    } catch {
      // Storage can be blocked; the review page will then show sample data.
    }

    setStatus(5, "waiting")
  }

  if (!repo) {
    return (
      <div className="mx-auto max-w-3xl">
        <p className="text-sm text-muted-foreground">
          No repository was chosen.{" "}
          <Link href="/dashboard" className="text-primary underline">
            Go back to the Dashboard
          </Link>
        </p>
      </div>
    )
  }

  const themePickerOpen = themes.length > 0 && chosen === null
  const reviewReady = statuses[5] === "waiting"

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pipeline</h1>
        <p className="truncate text-sm text-muted-foreground">{repo}</p>
      </div>

      {/* The 7 stages */}
      <Card>
        <CardContent className="flex flex-col gap-1 py-4">
          {stageNames.map((name, index) => (
            <div
            key={name}
            className={cn(
              "flex items-center justify-between gap-4 rounded-md px-2 py-2.5 transition-colors duration-300",
              statuses[index] === "running" && "bg-accent/60"
            )}
          >
              <div className="flex items-center gap-3">
                <StatusIcon status={statuses[index]} />
                <span className="text-sm">
                  <span className="mr-2 text-muted-foreground">{index + 1}.</span>
                  {name}
                </span>
              </div>
              <span
                className={cn(
                  "text-xs text-muted-foreground",
                  statuses[index] !== "pending" && "text-foreground"
                )}
              >
                {statusText[statuses[index]]}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Video theme picker (appears at stage 4) */}
      {themePickerOpen && (
        <div className="flex flex-col gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-500">
          <h2 className="text-lg font-medium">Choose a video theme</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {themes.map((theme) => (
              <Card
                key={theme.id}
                className="cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-lg"
                onClick={() => handleChoose(theme)}
              >
                <CardHeader>
                  <CardTitle>{theme.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
                  {/* Placeholder for a theme preview image */}
                  <div className="flex h-24 items-center justify-center rounded-md bg-muted text-xs">
                    Preview
                  </div>
                  <p>{theme.description}</p>
                  <Button size="sm" variant="secondary">
                    Use this theme
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Shows after a theme is picked */}
      {chosen && (
        <p className="text-sm text-muted-foreground">
          Theme selected:{" "}
          <span className="text-foreground">
            {themes.find((t) => t.id === chosen)?.name}
          </span>
        </p>
      )}

      {/* Goes to the video preview screen */}
      {reviewReady && (
        <div className="flex gap-3">
          <Button asChild>
            <Link href="/dashboard/video">Continue to video preview</Link>
          </Button>
        </div>
      )}
    </div>
  )
}

// useSearchParams needs a Suspense wrapper in Next.js.
export default function PipelinePage() {
  return (
    <Suspense fallback={null}>
      <PipelineView />
    </Suspense>
  )
}