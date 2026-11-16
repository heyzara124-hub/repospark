"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  ExternalLink,
  Film,
  Layers,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Video,
  Volume2,
  VolumeX,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  analyzeRepo,
  checkClaims,
  generateCaptions,
  getDefaultScenes,
  type RepoProfile,
  type VideoScene,
  type VideoTheme,
} from "@/lib/mock"
import { cn } from "@/lib/utils"

const TOTAL_DURATION = 30 // seconds
const RENDER_DURATION_MS = 3000 // 3 seconds fake rendering

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, "0")}`
}

export default function VideoPreviewPage() {
  const [mounted, setMounted] = useState(false)
  const [profile, setProfile] = useState<RepoProfile | null>(null)
  const [theme, setTheme] = useState<VideoTheme | null>(null)
  const [wantsVideo, setWantsVideo] = useState(true)
  const [rendering, setRendering] = useState(true)
  const [renderProgress, setRenderProgress] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const playerRef = useRef<HTMLDivElement>(null)

  const scenes: VideoScene[] = getDefaultScenes(profile?.name ?? "weather-app")

  // Find currently active scene based on playback position
  const activeScene =
    scenes.find(
      (s) => currentTime >= s.startTime && currentTime < s.endTime
    ) ?? scenes[scenes.length - 1]

  // Load session from browser storage on mount
  useEffect(() => {
    let savedProfile: RepoProfile | null = null
    let savedTheme: VideoTheme | null = null
    let savedWantsVideo = true
    try {
      const raw = sessionStorage.getItem("repospark-session")
      if (raw) {
        const saved = JSON.parse(raw)
        if (saved.profile) savedProfile = saved.profile
        if (saved.theme) savedTheme = saved.theme
        if (saved.wantsVideo !== undefined) savedWantsVideo = Boolean(saved.wantsVideo)
      }
    } catch {
      // Storage access can be restricted; fallback gracefully
    }

    queueMicrotask(() => {
      if (savedProfile) setProfile(savedProfile)
      if (savedTheme) setTheme(savedTheme)
      setWantsVideo(savedWantsVideo)
      if (!savedWantsVideo && !savedTheme) {
        setRendering(false)
      }
      setMounted(true)
    })
  }, [])

  // Simulated 3-second rendering progress
  useEffect(() => {
    if (!rendering) return

    const intervalMs = 60
    const step = 100 / (RENDER_DURATION_MS / intervalMs)

    const timer = setInterval(() => {
      setRenderProgress((prev) => {
        const next = prev + step
        if (next >= 100) {
          clearInterval(timer)
          setTimeout(() => {
            setRendering(false)
          }, 200)
          return 100
        }
        return next
      })
    }, intervalMs)

    return () => clearInterval(timer)
  }, [rendering])

  // Simulated video playback ticker
  useEffect(() => {
    if (!playing || rendering) return

    const tickMs = 100
    const timer = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + tickMs / 1000
        if (next >= TOTAL_DURATION) {
          setPlaying(false)
          return 0
        }
        return next
      })
    }, tickMs)

    return () => clearInterval(timer)
  }, [playing, rendering])

  // Listen to fullscreen changes
  useEffect(() => {
    function onFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener("fullscreenchange", onFullscreenChange)
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange)
  }, [])

  function togglePlay() {
    setPlaying((prev) => !prev)
  }

  function handleScrub(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    setCurrentTime(pos * TOTAL_DURATION)
  }

  function handleJumpToScene(scene: VideoScene) {
    setCurrentTime(scene.startTime)
    setPlaying(true)
  }

  function handleRegenerate() {
    setPlaying(false)
    setCurrentTime(0)
    setRenderProgress(0)
    setRenderProgress(0)
    setRendering(true)
  }

  function toggleFullscreen() {
    if (!playerRef.current) return
    if (!document.fullscreenElement) {
      playerRef.current.requestFullscreen().catch(() => {})
    } else {
      document.exitFullscreen().catch(() => {})
    }
  }

  async function handleLoadSample() {
    const sampleProfile = await analyzeRepo("https://github.com/demo/weather-app")
    const sampleCaptions = await generateCaptions(sampleProfile)
    const sampleClaims = await checkClaims(sampleCaptions)
    const sampleTheme: VideoTheme = {
      id: "clean",
      name: "Clean Demo",
      description: "Bright, minimal screens with short captions.",
    }

    setProfile(sampleProfile)
    setTheme(sampleTheme)

    try {
      sessionStorage.setItem(
        "repospark-session",
        JSON.stringify({
          profile: sampleProfile,
          captions: sampleCaptions,
          claims: sampleClaims,
          theme: sampleTheme,
        })
      )
    } catch {
      // ignore
    }

    setRenderProgress(0)
    setRendering(true)
  }

  // Initial loading state while reading client session
  if (!mounted) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-center py-20 text-center">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="mt-4 text-sm text-muted-foreground">Loading video preview...</p>
      </div>
    )
  }

  // Empty state if video creation was skipped or no session exists
  if ((!wantsVideo || (!profile && !theme)) && !rendering) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center py-16 text-center">
        <Card className="w-full">
          <CardHeader className="flex flex-col items-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Film className="size-6" />
            </div>
            <CardTitle className="mt-3 text-xl">
              {!wantsVideo ? "Video Generation Skipped" : "No Video Generated Yet"}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4 text-sm text-muted-foreground">
            <p className="max-w-md">
              {!wantsVideo
                ? `You chose to skip the showcase video for ${profile?.name ?? "this project"}. You can generate a video now or proceed to the review screen.`
                : "You haven't run a repository through the pipeline yet. Run a repo to generate AI captions, claim checks, and a showcase video."}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button onClick={handleLoadSample}>
                <Film className="mr-1.5 size-4" /> Generate video now
              </Button>
              <Button asChild variant="outline">
                <Link href="/review">
                  Continue to review <ArrowRight className="ml-1.5 size-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const activeThemeName = theme?.name ?? "Clean Demo"
  const isDevTheme = theme?.id === "dev"

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 pb-12">
      {/* Top title and breadcrumb */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link href="/dashboard" className="hover:underline">
              Dashboard
            </Link>
            <span>/</span>
            <Link href="/dashboard/pipeline" className="hover:underline">
              Pipeline
            </Link>
            <span>/</span>
            <span className="text-foreground">Video Preview</span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Showcase Video</h1>
        </div>
        <div className="flex items-center gap-2 pt-2 sm:pt-0">
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium">
            <Video className="size-3.5 text-primary" />
            Theme: <span className="text-foreground">{activeThemeName}</span>
          </span>
        </div>
      </div>

      {/* Rendering State */}
      {rendering ? (
        <Card className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
          <CardContent className="flex flex-col items-center justify-center gap-6 py-16 text-center">
            <div className="relative flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Film className="size-8 animate-pulse" />
              <Loader2 className="absolute -inset-1 size-18 animate-spin text-primary/30" />
            </div>

            <div className="max-w-md">
              <h2 className="text-lg font-medium">Rendering Showcase Video</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {renderProgress < 35 && "Composing Remotion timeline from repository assets..."}
                {renderProgress >= 35 &&
                  renderProgress < 75 &&
                  `Applying ${activeThemeName} visual layout, typography & transitions...`}
                {renderProgress >= 75 && "Encoding 1080p video preview..."}
              </p>
            </div>

            {/* Progress bar */}
            <div className="w-full max-w-md">
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all duration-150 ease-out"
                  style={{ width: `${renderProgress}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                <span>Remotion Engine</span>
                <span className="font-mono">{Math.round(renderProgress)}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Video Player Area */
        <div className="flex flex-col gap-6">
          <div
            ref={playerRef}
            className="group relative aspect-video w-full overflow-hidden rounded-xl border bg-zinc-950 text-white shadow-2xl transition-all select-none"
          >
            {/* Top overlay inside player */}
            <div className="absolute top-0 right-0 left-0 z-20 flex items-center justify-between p-4 bg-gradient-to-b from-black/80 via-black/30 to-transparent">
              <div className="flex items-center gap-2">
                <span className="flex size-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-mono text-xs font-medium tracking-wide text-zinc-300">
                  {profile?.name ?? "weather-app"} · {activeThemeName}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] text-zinc-300 backdrop-blur">
                  1080p · 30 FPS
                </span>
                <span className="hidden rounded bg-primary/20 px-2 py-0.5 text-[11px] font-medium text-primary-foreground sm:inline-block">
                  Remotion
                </span>
              </div>
            </div>

            {/* Simulated Dynamic Video Canvas Content */}
            <div
              onClick={togglePlay}
              className="absolute inset-0 flex cursor-pointer items-center justify-center overflow-hidden p-6 text-center"
            >
              {/* Animated subtle grid background */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #4f46e5 1px, transparent 1px), linear-gradient(to bottom, #4f46e5 1px, transparent 1px)",
                  backgroundSize: "40px 40px",
                }}
              />

              {/* Theme-specific visual glow */}
              <div
                aria-hidden
                className={cn(
                  "pointer-events-none absolute h-72 w-72 rounded-full blur-3xl opacity-30 transition-all duration-700",
                  isDevTheme ? "bg-emerald-500" : "bg-indigo-500"
                )}
              />

              {/* Scene 1: Intro (0s - 6s) */}
              {activeScene.id === "intro" && (
                <div className="relative z-10 flex flex-col items-center gap-3 animate-in fade-in zoom-in-95 duration-500">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-zinc-200 backdrop-blur">
                    <Sparkles className="size-3.5 text-indigo-400" />
                    Showcase Intro
                  </span>
                  <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
                    {profile?.name ?? "weather-app"}
                  </h2>
                  <p className="max-w-md text-sm text-zinc-300 sm:text-base">
                    {profile?.description ??
                      "A web app that helps developers share their projects."}
                  </p>
                </div>
              )}

              {/* Scene 2: Tech stack (6s - 14s) */}
              {activeScene.id === "stack" && (
                <div className="relative z-10 flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-500">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-zinc-200 backdrop-blur">
                    <Code2 className="size-3.5 text-emerald-400" />
                    Architecture & Stack
                  </span>
                  <h3 className="text-2xl font-bold tracking-tight sm:text-4xl">
                    Built with Modern Tooling
                  </h3>
                  <div className="flex flex-wrap justify-center gap-2 max-w-lg">
                    {(profile?.languages ?? ["TypeScript", "CSS"]).map((lang) => (
                      <span
                        key={lang}
                        className="rounded-md border border-indigo-400/40 bg-indigo-950/60 px-3 py-1 text-xs font-semibold text-indigo-200 shadow"
                      >
                        {lang}
                      </span>
                    ))}
                    {(profile?.dependencies ?? ["next", "react", "tailwindcss"]).map((dep) => (
                      <span
                        key={dep}
                        className="rounded-md border border-white/20 bg-zinc-900/80 px-3 py-1 font-mono text-xs text-zinc-200 shadow"
                      >
                        {dep}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Scene 3: Features (14s - 24s) */}
              {activeScene.id === "features" && (
                <div className="relative z-10 flex flex-col items-center gap-3 animate-in fade-in zoom-in-95 duration-500">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-zinc-200 backdrop-blur">
                    <Layers className="size-3.5 text-amber-400" />
                    Core Features & Verification
                  </span>
                  <h3 className="text-2xl font-bold tracking-tight sm:text-4xl">
                    Verified Capabilities
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left max-w-md w-full">
                    <div className="rounded-lg border border-white/15 bg-white/5 p-2.5 backdrop-blur">
                      <p className="text-xs font-semibold text-white">Full TypeScript Support</p>
                      <p className="text-[11px] text-zinc-400">Validated via package.json</p>
                    </div>
                    <div className="rounded-lg border border-white/15 bg-white/5 p-2.5 backdrop-blur">
                      <p className="text-xs font-semibold text-white">Next.js App Router</p>
                      <p className="text-[11px] text-zinc-400">Server & Client components</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Scene 4: Outro (24s - 30s) */}
              {activeScene.id === "outro" && (
                <div className="relative z-10 flex flex-col items-center gap-3 animate-in fade-in zoom-in-95 duration-500">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-zinc-200 backdrop-blur">
                    <ExternalLink className="size-3.5 text-sky-400" />
                    Open Source & Connect
                  </span>
                  <h3 className="text-2xl font-bold tracking-tight sm:text-4xl">
                    Star the Project on GitHub
                  </h3>
                  <p className="font-mono text-xs text-indigo-300">
                    {profile?.url ?? "https://github.com/demo/weather-app"}
                  </p>
                  <p className="text-xs text-zinc-400">Created with RepoSpark</p>
                </div>
              )}

              {/* Big play button overlay when paused */}
              {!playing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/45 backdrop-blur-[1.5px] transition-all">
                  <div className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl transition-transform hover:scale-110">
                    <Play className="ml-1 size-7 fill-current" />
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Controls Bar */}
            <div className="absolute right-0 bottom-0 left-0 z-30 flex flex-col bg-gradient-to-t from-black/95 via-black/80 to-transparent p-3 pt-6">
              {/* Scrubber timeline */}
              <div
                onClick={handleScrub}
                role="slider"
                tabIndex={0}
                aria-label="Video timeline scrubber"
                aria-valuemin={0}
                aria-valuemax={TOTAL_DURATION}
                aria-valuenow={Math.round(currentTime)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") {
                    setCurrentTime((t) => Math.min(TOTAL_DURATION, t + 5))
                  } else if (e.key === "ArrowLeft") {
                    setCurrentTime((t) => Math.max(0, t - 5))
                  } else if (e.key === " ") {
                    e.preventDefault()
                    togglePlay()
                  }
                }}
                className="group/timeline relative mb-2 h-2 w-full cursor-pointer rounded-full bg-white/20 transition-all hover:h-3 focus-visible:ring-2 focus-visible:ring-primary outline-none"
                title="Click or use arrow keys to seek"
              >
                {/* Scene markers */}
                {scenes.map((scene) => (
                  <div
                    key={scene.id}
                    style={{ left: `${(scene.startTime / TOTAL_DURATION) * 100}%` }}
                    className="absolute top-0 bottom-0 w-0.5 bg-white/40"
                  />
                ))}

                {/* Progress fill */}
                <div
                  className="relative h-full rounded-full bg-primary"
                  style={{ width: `${(currentTime / TOTAL_DURATION) * 100}%` }}
                >
                  <span className="absolute top-1/2 -right-1.5 size-3 -translate-y-1/2 rounded-full bg-white shadow opacity-0 group-hover/timeline:opacity-100 transition-opacity" />
                </div>
              </div>

              {/* Controls buttons row */}
              <div className="flex items-center justify-between text-xs text-zinc-300">
                <div className="flex items-center gap-1.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="flex size-8 items-center justify-center rounded-lg hover:bg-white/10 hover:text-white transition-colors"
                    aria-label={playing ? "Pause" : "Play"}
                  >
                    {playing ? (
                      <Pause className="size-4 fill-current" />
                    ) : (
                      <Play className="size-4 fill-current" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentTime(0)}
                    className="flex size-8 items-center justify-center rounded-lg hover:bg-white/10 hover:text-white transition-colors"
                    title="Restart video"
                    aria-label="Restart"
                  >
                    <RotateCcw className="size-3.5" />
                  </button>

                  <span className="font-mono text-xs pl-1">
                    {formatTime(currentTime)} / {formatTime(TOTAL_DURATION)}
                  </span>

                  <span className="hidden items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[11px] font-medium text-zinc-300 sm:inline-flex">
                    {activeScene.title}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    className="flex size-8 items-center justify-center rounded-lg hover:bg-white/10 hover:text-white transition-colors"
                    aria-label={isMuted ? "Unmute" : "Mute"}
                  >
                    {isMuted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="flex size-8 items-center justify-center rounded-lg hover:bg-white/10 hover:text-white transition-colors"
                    aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                  >
                    {isFullscreen ? (
                      <Minimize2 className="size-4" />
                    ) : (
                      <Maximize2 className="size-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Video Scene List Cards */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-medium">Video Scenes & Storyboard</h2>
              <span className="text-xs text-muted-foreground">
                {scenes.length} scenes · {TOTAL_DURATION}s total
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {scenes.map((scene, idx) => {
                const isActive = activeScene.id === scene.id
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => handleJumpToScene(scene)}
                    className={cn(
                      "flex flex-col justify-between rounded-xl border bg-card p-3.5 text-left transition-all hover:bg-accent/40",
                      isActive
                        ? "border-primary bg-primary/5 ring-1 ring-primary/40 shadow-sm"
                        : "hover:border-foreground/20"
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-xs font-semibold text-primary">
                          0{idx + 1}
                        </span>
                        <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                          {scene.duration}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium">{scene.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                        {scene.description}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-primary">
                      {isActive && playing ? (
                        <>
                          <span className="size-1.5 rounded-full bg-primary animate-ping" />
                          <span>Playing now</span>
                        </>
                      ) : (
                        <span className="text-muted-foreground">Jump to scene</span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse items-center justify-between gap-3 border-t pt-6 sm:flex-row">
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <Button
                variant="outline"
                onClick={handleRegenerate}
                className="w-full sm:w-auto"
              >
                <RefreshCw className="mr-1.5 size-4" />
                Regenerate video
              </Button>
              <Button variant="ghost" asChild className="w-full sm:w-auto">
                <Link href="/dashboard/pipeline">
                  <ArrowLeft className="mr-1.5 size-4" /> Pipeline
                </Link>
              </Button>
            </div>

            <Button asChild className="w-full sm:w-auto">
              <Link href="/review">
                Continue to review <ArrowRight className="ml-1.5 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
