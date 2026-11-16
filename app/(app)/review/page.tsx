"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Film,
  FolderGit2,
  Loader2,
  Play,
  RefreshCw,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import {
  analyzeRepo,
  checkClaims,
  generateCaptions,
  publish,
  type Captions,
  type Claim,
  type RepoProfile,
  type VideoTheme,
} from "@/lib/mock"

type Platform = "linkedin" | "devto"

const platformNames: Record<Platform, string> = {
  linkedin: "LinkedIn",
  devto: "Dev.to",
}

const textareaClass =
  "min-h-64 w-full rounded-lg border border-input bg-transparent p-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export default function ReviewPage() {
  const [profile, setProfile] = useState<RepoProfile | null>(null)
  const [captions, setCaptions] = useState<Captions | null>(null)
  const [claims, setClaims] = useState<Claim[]>([])
  const [theme, setTheme] = useState<VideoTheme | null>(null)
  const [wantsVideo, setWantsVideo] = useState(true)
  const [regenerating, setRegenerating] = useState(false)
  const [approved, setApproved] = useState(false)
  const [publishing, setPublishing] = useState<Platform | null>(null)
  const [published, setPublished] = useState<Partial<Record<Platform, string>>>({})
  const [connected, setConnected] = useState({ linkedin: false, devto: false })
  const [loadError, setLoadError] = useState<string | null>(null)

  // Load what the pipeline saved. If nothing is saved, use sample data.
  async function loadData() {
    setLoadError(null)
    try {
      let saved = null
      try {
        const raw = sessionStorage.getItem("repospark-session")
        if (raw) saved = JSON.parse(raw)
      } catch {
        // Storage access might be restricted
      }

      if (saved?.captions && saved?.claims) {
        setProfile(saved.profile ?? null)
        setCaptions(saved.captions)
        setClaims(saved.claims)
        setTheme(saved.theme ?? null)
        if (saved.wantsVideo !== undefined) {
          setWantsVideo(Boolean(saved.wantsVideo))
        }
      } else {
        const p = await analyzeRepo("https://github.com/demo/weather-app")
        const c = await generateCaptions(p)
        const cl = await checkClaims(c)
        setProfile(p)
        setCaptions(c)
        setClaims(cl)
      }

      try {
        setConnected({
          linkedin: localStorage.getItem("repospark-linkedin") === "1",
          devto: localStorage.getItem("repospark-devto") === "1",
        })
      } catch {
        // ignore
      }
    } catch {
      setLoadError("Failed to load review drafts. Please try again.")
    }
  }

  useEffect(() => {
    let active = true

    async function initialLoad() {
      try {
        let saved = null
        try {
          const raw = sessionStorage.getItem("repospark-session")
          if (raw) saved = JSON.parse(raw)
        } catch {
          // Storage access might be restricted
        }

        let p: RepoProfile | null = null
        let c: Captions | null = null
        let cl: Claim[] = []
        let th: VideoTheme | null = null
        let hasVideo = true

        if (saved?.captions && saved?.claims) {
          p = saved.profile ?? null
          c = saved.captions
          cl = saved.claims
          th = saved.theme ?? null
          if (saved.wantsVideo !== undefined) {
            hasVideo = Boolean(saved.wantsVideo)
          }
        } else {
          p = await analyzeRepo("https://github.com/demo/weather-app")
          c = await generateCaptions(p)
          cl = await checkClaims(c)
        }

        let isLinkedin = false
        let isDevto = false
        try {
          isLinkedin = localStorage.getItem("repospark-linkedin") === "1"
          isDevto = localStorage.getItem("repospark-devto") === "1"
        } catch {
          // ignore
        }

        if (active) {
          setProfile(p)
          setCaptions(c)
          setClaims(cl)
          setTheme(th)
          setWantsVideo(hasVideo)
          setConnected({ linkedin: isLinkedin, devto: isDevto })
        }
      } catch {
        if (active) {
          setLoadError("Failed to load review drafts. Please try again.")
        }
      }
    }

    initialLoad()
    return () => {
      active = false
    }
  }, [])

  // Re-runs the Content Generator, then pretends the Checker fixed the claims.
  async function handleRegenerate() {
    if (!profile) return
    setRegenerating(true)
    setApproved(false)
    try {
      const newCaptions = await generateCaptions(profile)
      setCaptions(newCaptions)
      setClaims((prev) =>
        prev.map((c) => ({ ...c, supported: true, evidence: c.evidence ?? "README.md" }))
      )
    } finally {
      setRegenerating(false)
    }
  }

  async function handlePublish(platform: Platform) {
    setPublishing(platform)
    try {
      const result = await publish(platform)
      setPublished((prev) => ({ ...prev, [platform]: result.url }))
    } finally {
      setPublishing(null)
    }
  }

  if (loadError) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center py-20 text-center">
        <Card className="w-full shadow-lg">
          <CardHeader className="flex flex-col items-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <AlertCircle className="size-7" />
            </div>
            <CardTitle className="mt-4 text-xl">Error Loading Review</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4 text-sm text-muted-foreground">
            <p>{loadError}</p>
            <div className="flex gap-3">
              <Button onClick={loadData} className="h-10 px-4">
                <RefreshCw className="mr-1.5 size-4" /> Try again
              </Button>
              <Button asChild variant="outline" className="h-10 px-4">
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!captions) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-center py-20 text-center">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="mt-4 text-sm text-muted-foreground">
          Loading review drafts and claim checks...
        </p>
      </div>
    )
  }

  const flagged = claims.filter((c) => !c.supported)

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 pb-12">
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
            <span className="text-foreground">Human Review</span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Review & Approve</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review drafts, check verified claims against the repo, and authorize publication.
          </p>
        </div>

        {profile && (
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted/40 px-3 py-1 font-mono text-xs text-muted-foreground">
            <FolderGit2 className="size-3.5 text-primary" />
            {profile.name}
          </span>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Drafts (left, wider) */}
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Tabs defaultValue="linkedin">
            <TabsList className="w-full sm:w-auto">
              <TabsTrigger value="linkedin" className="flex-1 sm:flex-initial">
                LinkedIn Draft
              </TabsTrigger>
              <TabsTrigger value="devto" className="flex-1 sm:flex-initial">
                Dev.to Article
              </TabsTrigger>
            </TabsList>
            <TabsContent value="linkedin" className="mt-3">
              <textarea
                aria-label="LinkedIn post draft content"
                className={textareaClass}
                value={captions.linkedin}
                onChange={(e) => {
                  setApproved(false)
                  setCaptions({ ...captions, linkedin: e.target.value })
                }}
              />
            </TabsContent>
            <TabsContent value="devto" className="mt-3">
              <textarea
                aria-label="Dev.to article draft content"
                className={textareaClass}
                value={captions.devto}
                onChange={(e) => {
                  setApproved(false)
                  setCaptions({ ...captions, devto: e.target.value })
                }}
              />
            </TabsContent>
          </Tabs>

          {/* Video preview placeholder card (only shown if user created a video) */}
          {wantsVideo && (
            <Card className="shadow-sm">
              <CardContent className="flex flex-col gap-3 py-4">
                <div className="relative flex h-36 items-center justify-center gap-2 rounded-lg bg-zinc-950 text-white overflow-hidden border">
                  <div className="flex flex-col items-center gap-2 z-10">
                    <div className="flex size-10 items-center justify-center rounded-full bg-primary/20 text-primary">
                      <Play className="ml-0.5 size-5 fill-current" />
                    </div>
                    <span className="text-xs font-medium text-zinc-300">
                      Showcase Video Preview (30s)
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    Theme:{" "}
                    <span className="font-medium text-foreground">
                      {theme ? theme.name : "Clean Demo"}
                    </span>
                  </span>
                  <Button asChild variant="outline" size="sm" className="h-8 text-xs">
                    <Link href="/dashboard/video">
                      <Film className="mr-1.5 size-3.5" /> Watch full video
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Checker results (right) */}
        <Card className="h-fit shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Evidence Checker</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            {claims.map((claim) => (
              <div
                key={claim.text}
                className={cn(
                  "flex items-start gap-2.5 rounded-lg border p-2.5 transition-colors",
                  !claim.supported && "border-destructive/60 bg-destructive/10"
                )}
              >
                {claim.supported ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                ) : (
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
                )}
                <div className="min-w-0">
                  <p className="font-medium text-xs sm:text-sm">{claim.text}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {claim.supported
                      ? `Verified in ${claim.evidence}`
                      : "Not found in repository"}
                  </p>
                </div>
              </div>
            ))}
            <p className="text-xs text-muted-foreground pt-1 border-t">
              {flagged.length === 0
                ? "All claims are verified by repository evidence."
                : `${flagged.length} claim flagged. Edit the draft text or regenerate.`}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={() => setApproved(true)}
          disabled={approved}
          className="h-10 px-5 text-sm"
        >
          {approved ? "Approved ✓" : "Approve content"}
        </Button>
        <Button
          variant="secondary"
          onClick={handleRegenerate}
          disabled={regenerating}
          className="h-10 px-4 text-sm"
        >
          <RefreshCw className={cn("mr-1.5 size-4", regenerating && "animate-spin")} />
          {regenerating ? "Regenerating..." : "Regenerate drafts"}
        </Button>
      </div>

      {/* Publishing (only after approval) */}
      {approved && (
        <Card className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 shadow-md border-primary/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Publish Approved Content</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            {(["linkedin", "devto"] as Platform[]).map((platform) => (
              <div
                key={platform}
                className="flex items-center justify-between gap-4 rounded-lg border bg-muted/20 p-3"
              >
                <div>
                  <span className="font-medium">{platformNames[platform]}</span>
                  <p className="text-xs text-muted-foreground">
                    {platform === "linkedin" ? "Posts to your feed" : "Publishes article draft"}
                  </p>
                </div>

                {published[platform] ? (
                  <span className="flex items-center gap-1 text-xs font-medium text-primary">
                    <CheckCircle2 className="size-4" /> Published
                  </span>
                ) : connected[platform] ? (
                  <Button
                    size="sm"
                    className="h-9 px-4 text-xs"
                    onClick={() => handlePublish(platform)}
                    disabled={publishing === platform}
                  >
                    {publishing === platform ? (
                      <>
                        <Loader2 className="mr-1.5 size-3.5 animate-spin" /> Publishing...
                      </>
                    ) : (
                      <>
                        Publish now <ArrowRight className="ml-1 size-3.5" />
                      </>
                    )}
                  </Button>
                ) : (
                  <Button asChild variant="outline" size="sm" className="h-9 text-xs">
                    <Link href="/connect">Connect account</Link>
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
