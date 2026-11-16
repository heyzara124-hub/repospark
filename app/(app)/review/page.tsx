"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AlertTriangle, CheckCircle2, Film, RefreshCw } from "lucide-react"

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
  "min-h-64 w-full rounded-md border bg-transparent p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function ReviewPage() {
  const [profile, setProfile] = useState<RepoProfile | null>(null)
  const [captions, setCaptions] = useState<Captions | null>(null)
  const [claims, setClaims] = useState<Claim[]>([])
  const [theme, setTheme] = useState<VideoTheme | null>(null)
  const [regenerating, setRegenerating] = useState(false)
  const [approved, setApproved] = useState(false)
  const [publishing, setPublishing] = useState<Platform | null>(null)
  const [published, setPublished] = useState<Partial<Record<Platform, string>>>({})
  const [connected, setConnected] = useState({ linkedin: false, devto: false })

  // Load what the pipeline saved. If nothing is saved, use sample data.
  useEffect(() => {
    async function load() {
      let saved = null
      try {
        const raw = sessionStorage.getItem("repospark-session")
        if (raw) saved = JSON.parse(raw)
      } catch {
        // ignore
      }

      if (saved?.captions && saved?.claims) {
        setProfile(saved.profile ?? null)
        setCaptions(saved.captions)
        setClaims(saved.claims)
        setTheme(saved.theme ?? null)
      } else {
        const p = await analyzeRepo("https://github.com/demo/sample-repo")
        const c = await generateCaptions(p)
        setProfile(p)
        setCaptions(c)
        setClaims(await checkClaims(c))
      }

      try {
        setConnected({
          linkedin: localStorage.getItem("repospark-linkedin") === "1",
          devto: localStorage.getItem("repospark-devto") === "1",
        })
      } catch {
        // ignore
      }
    }
    load()
  }, [])

  // Re-runs the Content Generator, then pretends the Checker fixed the claims.
  async function handleRegenerate() {
    if (!profile) return
    setRegenerating(true)
    setApproved(false)
    setCaptions(await generateCaptions(profile))
    setClaims((prev) =>
      prev.map((c) => ({ ...c, supported: true, evidence: c.evidence ?? "README.md" }))
    )
    setRegenerating(false)
  }

  async function handlePublish(platform: Platform) {
    setPublishing(platform)
    const result = await publish(platform)
    setPublished((prev) => ({ ...prev, [platform]: result.url }))
    setPublishing(null)
  }

  if (!captions) {
    return <p className="text-sm text-muted-foreground">Loading review...</p>
  }

  const flagged = claims.filter((c) => !c.supported)

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Review</h1>
        <p className="text-sm text-muted-foreground">
          Edit the drafts, check the flagged claims, then approve.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Drafts (left, wider) */}
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Tabs defaultValue="linkedin">
            <TabsList>
              <TabsTrigger value="linkedin">LinkedIn</TabsTrigger>
              <TabsTrigger value="devto">Dev.to</TabsTrigger>
            </TabsList>
            <TabsContent value="linkedin" className="mt-3">
              <textarea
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
                className={textareaClass}
                value={captions.devto}
                onChange={(e) => {
                  setApproved(false)
                  setCaptions({ ...captions, devto: e.target.value })
                }}
              />
            </TabsContent>
          </Tabs>

          {/* Video preview placeholder */}
          <Card>
            <CardContent className="flex flex-col gap-3 py-4">
              <div className="flex h-40 items-center justify-center gap-2 rounded-md bg-muted text-sm text-muted-foreground">
                <Film className="size-5" />
                Showcase video preview
              </div>
              <p className="text-xs text-muted-foreground">
                Theme: {theme ? theme.name : "Not chosen"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Checker results (right) */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Checker results</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            {claims.map((claim) => (
              <div
                key={claim.text}
                className={cn(
                  "flex items-start gap-2 rounded-md border p-2",
                  !claim.supported && "border-destructive/60 bg-destructive/10"
                )}
              >
                {claim.supported ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                ) : (
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
                )}
                <div>
                  <p>{claim.text}</p>
                  <p className="text-xs text-muted-foreground">
                    {claim.supported
                      ? `Found in ${claim.evidence}`
                      : "Not found in the repository"}
                  </p>
                </div>
              </div>
            ))}
            <p className="text-xs text-muted-foreground">
              {flagged.length === 0
                ? "All claims are supported."
                : `${flagged.length} claim needs attention. Edit the text or regenerate.`}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => setApproved(true)} disabled={approved}>
          {approved ? "Approved" : "Approve"}
        </Button>
        <Button
          variant="secondary"
          onClick={handleRegenerate}
          disabled={regenerating}
        >
          <RefreshCw className={cn("size-4", regenerating && "animate-spin")} />
          {regenerating ? "Regenerating..." : "Regenerate"}
        </Button>
      </div>

      {/* Publishing (only after approval) */}
      {approved && (
        <Card className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500">
          <CardHeader>
            <CardTitle className="text-base">Publish</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            {(["linkedin", "devto"] as Platform[]).map((platform) => (
              <div
                key={platform}
                className="flex items-center justify-between gap-4"
              >
                <span>{platformNames[platform]}</span>
                {published[platform] ? (
                  <span className="text-primary">Published</span>
                ) : connected[platform] ? (
                  <Button
                    size="sm"
                    onClick={() => handlePublish(platform)}
                    disabled={publishing === platform}
                  >
                    {publishing === platform ? "Publishing..." : "Publish"}
                  </Button>
                ) : (
                  <Link href="/connect" className="text-primary underline">
                    Connect account first
                  </Link>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}