"use client"

import { Suspense, useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Circle,
  Clock,
  FolderGit2,
  Loader2,
  MinusCircle,
  RefreshCw,
  Video,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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

type Status = "pending" | "running" | "waiting" | "done" | "error" | "skipped"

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
  error: "Failed",
  skipped: "Skipped",
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function StatusIcon({ status }: { status: Status }) {
  if (status === "done") return <Check className="size-4 text-primary" />
  if (status === "running")
    return <Loader2 className="size-4 animate-spin text-primary" />
  if (status === "waiting") return <Clock className="size-4 text-primary" />
  if (status === "error")
    return <AlertTriangle className="size-4 text-destructive" />
  if (status === "skipped")
    return <MinusCircle className="size-4 text-muted-foreground/60" />
  return <Circle className="size-4 text-muted-foreground" />
}

function PipelineView({ repo }: { repo: string }) {
  const [statuses, setStatuses] = useState<Status[]>(
    stageNames.map(() => "pending")
  )
  const [themes, setThemes] = useState<VideoTheme[]>([])
  const [chosen, setChosen] = useState<string | null>(null)
  const [showVideoDialog, setShowVideoDialog] = useState(false)
  const [wantsVideo, setWantsVideo] = useState<boolean | null>(null)
  const [stageError, setStageError] = useState<{ index: number; message: string } | null>(null)

  // Keeps results between steps without re-rendering the page.
  const data = useRef<{ profile?: RepoProfile; captions?: Captions }>({})
  // Stops the pipeline from starting twice in React Strict Mode double-invoke.
  const started = useRef(false)

  function setStatus(index: number, status: Status) {
    setStatuses((prev) => prev.map((s, i) => (i === index ? status : s)))
  }

  const runInitialStages = useCallback(async () => {
    setStageError(null)
    try {
      setStatus(0, "running")
      data.current.profile = await analyzeRepo(repo)
      setStatus(0, "done")

      setStatus(1, "running")
      data.current.captions = await generateCaptions(data.current.profile)
      setStatus(1, "done")

      // Pause here and present the decision dialog
      setShowVideoDialog(true)
    } catch (err) {
      setStatus(0, "error")
      setStageError({
        index: 0,
        message:
          err instanceof Error && err.message
            ? err.message
            : "Failed while running initial agent stages. Please retry.",
      })
    }
  }, [repo])

  // Stages 0 and 1 start automatically when the page opens.
  // Because PipelineView is keyed on `repo`, this component fully remounts
  // for each new repo URL, so started.current always starts as false.
  useEffect(() => {
    if (started.current || !repo) return
    started.current = true
    runInitialStages()
  }, [repo, runInitialStages])

  // Handles decision: "Yes, create video" vs "No, skip video"
  async function handleVideoDecision(createVideo: boolean) {
    setShowVideoDialog(false)
    setWantsVideo(createVideo)

    if (createVideo) {
      // User wants video: run video capture and theme suggestions
      try {
        setStatus(2, "running")
        setStatus(3, "running")
        const [suggested] = await Promise.all([suggestThemes(), wait(2000)])
        setThemes(suggested)
        setStatus(3, "done")
        setStatus(2, "waiting") // Waiting for user to pick a theme
      } catch {
        setStatus(2, "error")
        setStageError({
          index: 2,
          message: "Failed while loading video themes. Please retry.",
        })
      }
    } else {
      // User skips video: mark video & theme stages as Skipped, run Checker immediately
      setStatus(2, "skipped")
      setStatus(3, "skipped")

      try {
        setStatus(4, "running")
        const captions =
          data.current.captions ?? (await generateCaptions(data.current.profile!))
        const claims = await checkClaims(captions)
        setStatus(4, "done")

        // Save session without video
        try {
          sessionStorage.setItem(
            "repospark-session",
            JSON.stringify({
              ...data.current,
              claims,
              theme: null,
              wantsVideo: false,
              repoUrl: repo,
            })
          )
        } catch {
          // ignore
        }

        setStatus(5, "waiting")
      } catch {
        setStatus(4, "error")
        setStageError({
          index: 4,
          message: "Failed during claim checking. Please retry this step.",
        })
      }
    }
  }

  // Runs after the user clicks a theme card (when video is chosen)
  async function handleChoose(theme: VideoTheme) {
    setChosen(theme.id)
    setStageError(null)

    try {
      setStatus(2, "running")
      await wait(2000) // pretend to render the video
      setStatus(2, "done")

      setStatus(4, "running")
      const captions =
        data.current.captions ?? (await generateCaptions(data.current.profile!))
      const claims = await checkClaims(captions)
      setStatus(4, "done")

      // Save everything including chosen theme and wantsVideo flag
      try {
        sessionStorage.setItem(
          "repospark-session",
          JSON.stringify({
            ...data.current,
            claims,
            theme,
            wantsVideo: true,
            repoUrl: repo,
          })
        )
      } catch {
        // Storage can be blocked; pages will show sample data.
      }

      setStatus(5, "waiting")
    } catch {
      setStatus(4, "error")
      setStageError({
        index: 4,
        message: "Failed during claim checking. Please retry this step.",
      })
    }
  }

  async function handleRetry() {
    if (!stageError) return
    if (stageError.index === 0) {
      await runInitialStages()
    } else if (stageError.index === 2) {
      await handleVideoDecision(true)
    } else if (stageError.index === 4) {
      if (wantsVideo && chosen) {
        const selectedTheme = themes.find((t) => t.id === chosen)
        if (selectedTheme) await handleChoose(selectedTheme)
      } else {
        await handleVideoDecision(false)
      }
    }
  }

  if (!repo) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center py-16 text-center">
        <Card className="w-full shadow-lg">
          <CardHeader className="flex flex-col items-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <FolderGit2 className="size-7 text-primary" />
            </div>
            <CardTitle className="mt-4 text-xl">No Repository Selected</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4 text-sm text-muted-foreground">
            <p>
              Please enter a GitHub repository URL on the dashboard to start the multi-agent pipeline.
            </p>
            <Button asChild className="h-10 px-4">
              <Link href="/dashboard">
                <ArrowLeft className="mr-1.5 size-4" /> Go to Dashboard
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const themePickerOpen = wantsVideo === true && themes.length > 0 && chosen === null
  const reviewReady = statuses[5] === "waiting"

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 pb-10">
      <div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Link href="/dashboard" className="hover:underline">
            Dashboard
          </Link>
          <span>/</span>
          <span className="text-foreground">Pipeline</span>
        </div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Agent Pipeline</h1>
        <p className="mt-1 truncate font-mono text-xs text-muted-foreground sm:text-sm">
          {repo}
        </p>
      </div>

      {/* Stage Error Alert */}
      {stageError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive motion-safe:animate-in motion-safe:fade-in"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="size-5 shrink-0" />
            <span>{stageError.message}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRetry}
            className="h-8 border-destructive/30 text-destructive hover:bg-destructive/20"
          >
            <RefreshCw className="mr-1.5 size-3.5" /> Retry
          </Button>
        </div>
      )}

      {/* The 7 stages */}
      <Card className="shadow-md">
        <CardContent className="flex flex-col gap-1 py-4">
          {stageNames.map((name, index) => {
            const isSkipped = statuses[index] === "skipped"
            return (
              <div
                key={name}
                className={cn(
                  "flex items-center justify-between gap-4 rounded-lg px-3 py-2.5 transition-colors duration-300",
                  statuses[index] === "running" && "bg-accent/60",
                  statuses[index] === "error" && "bg-destructive/10",
                  isSkipped && "opacity-50 bg-muted/20"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <StatusIcon status={statuses[index]} />
                  <span
                    className={cn(
                      "text-sm truncate",
                      isSkipped && "text-muted-foreground line-through"
                    )}
                  >
                    <span className="mr-2 font-mono text-xs text-muted-foreground">
                      0{index + 1}.
                    </span>
                    {name}
                  </span>
                </div>
                <span
                  className={cn(
                    "text-xs shrink-0 font-medium",
                    statuses[index] === "pending" && "text-muted-foreground font-normal",
                    statuses[index] === "running" && "text-primary",
                    statuses[index] === "done" && "text-muted-foreground font-normal",
                    statuses[index] === "waiting" && "text-primary",
                    statuses[index] === "error" && "text-destructive",
                    isSkipped && "text-muted-foreground italic font-normal"
                  )}
                >
                  {statusText[statuses[index]]}
                </span>
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Decision Dialog: "Make a video?" */}
      <Dialog open={showVideoDialog}>
        <DialogContent
          showClose={false}
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
          onPointerDownOutside={(e) => e.preventDefault()}
          className="w-[calc(100vw-2rem)] max-w-md p-5 sm:p-6"
        >
          <DialogHeader>
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:mx-0">
              <Video className="size-6" />
            </div>
            <DialogTitle className="mt-2 text-xl font-semibold">
              Do you want to create a Remotion showcase video for this project?
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
              RepoSpark can generate an animated 16:9 product showcase video tailored to your repository, or you can skip directly to post reviews.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleVideoDecision(false)}
              className="h-10 w-full sm:w-auto"
            >
              No, skip video
            </Button>
            <Button
              type="button"
              onClick={() => handleVideoDecision(true)}
              className="h-10 w-full sm:w-auto font-medium"
            >
              <Video className="mr-1.5 size-4" /> Yes, create video
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Video theme picker (appears at stage 4 if user chose video) */}
      {themePickerOpen && (
        <div className="flex flex-col gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-500">
          <div>
            <h2 className="text-lg font-medium">Choose a video theme</h2>
            <p className="text-xs text-muted-foreground">
              Select the creative angle for your Remotion showcase video.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {themes.map((theme) => (
              <Card
                key={theme.id}
                role="button"
                tabIndex={0}
                aria-label={`Select theme ${theme.name}`}
                className="cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-lg focus-visible:ring-2 focus-visible:ring-primary outline-none"
                onClick={() => handleChoose(theme)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    handleChoose(theme)
                  }
                }}
              >
                <CardHeader>
                  <CardTitle className="text-base">{theme.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
                  {/* Placeholder for a theme preview visual */}
                  <div className="flex h-24 items-center justify-center rounded-lg border border-dashed bg-muted/60 text-xs font-medium">
                    {theme.id === "dev" ? "Dark Code Theme" : "Clean Minimalist Theme"}
                  </div>
                  <p className="text-xs">{theme.description}</p>
                  <div className="rounded-lg bg-secondary py-2 text-center text-xs font-medium text-secondary-foreground">
                    Use this theme
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Shows after a theme is picked (if user chose video) */}
      {chosen && (
        <div className="rounded-lg border bg-muted/30 px-4 py-3 text-sm text-muted-foreground flex items-center justify-between">
          <span>Selected video theme:</span>
          <span className="font-medium text-foreground">
            {themes.find((t) => t.id === chosen)?.name}
          </span>
        </div>
      )}

      {/* Shows when video was skipped */}
      {wantsVideo === false && statuses[4] === "done" && (
        <div className="rounded-lg border border-dashed bg-muted/20 px-4 py-3 text-sm text-muted-foreground flex items-center justify-between">
          <span>Showcase video:</span>
          <span className="font-medium italic text-muted-foreground">Skipped by choice</span>
        </div>
      )}

      {/* Final Button: goes to /dashboard/video only if user chose Yes, otherwise to /review */}
      {reviewReady && (
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          {wantsVideo ? (
            <Button asChild className="h-10 px-5">
              <Link href="/dashboard/video">
                Continue to video preview <ArrowRight className="ml-1.5 size-4" />
              </Link>
            </Button>
          ) : (
            <Button asChild className="h-10 px-5">
              <Link href="/review">
                Continue to review <ArrowRight className="ml-1.5 size-4" />
              </Link>
            </Button>
          )}
          <Button asChild variant="outline" className="h-10 px-4">
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      )}
    </div>
  )
}

// useSearchParams needs a Suspense wrapper in Next.js.
function PipelinePageInner() {
  const repo = useSearchParams().get("repo") ?? ""
  return <PipelineView key={repo} repo={repo} />
}

export default function PipelinePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex max-w-3xl items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="size-6 animate-spin text-primary mr-2" />
          <span className="text-sm">Loading pipeline...</span>
        </div>
      }
    >
      <PipelinePageInner />
    </Suspense>
  )
}
