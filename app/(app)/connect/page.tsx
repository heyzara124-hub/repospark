"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Link2,
  Loader2,
  ShieldCheck,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Remembers "connected" in the browser so the Review page can read it.
// (In the real app, tokens and keys are stored encrypted on the server.)
function saveFlag(key: string, value: boolean) {
  try {
    localStorage.setItem(key, value ? "1" : "0")
  } catch {
    // Storage can be blocked; the page still works for this visit.
  }
}

export default function ConnectPage() {
  const [linkedin, setLinkedin] = useState(false)
  const [devto, setDevto] = useState(false)
  const [apiKey, setApiKey] = useState("")
  const [error, setError] = useState("")
  const [connecting, setConnecting] = useState(false)

  // Load saved state when the page opens.
  useEffect(() => {
    try {
      const isLinkedin = localStorage.getItem("repospark-linkedin") === "1"
      const isDevto = localStorage.getItem("repospark-devto") === "1"
      queueMicrotask(() => {
        setLinkedin(isLinkedin)
        setDevto(isDevto)
      })
    } catch {
      // ignore
    }
  }, [])

  // Pretend to go through the LinkedIn OAuth login screen.
  async function connectLinkedin() {
    setConnecting(true)
    await wait(1200)
    setLinkedin(true)
    saveFlag("repospark-linkedin", true)
    setConnecting(false)
  }

  function disconnectLinkedin() {
    setLinkedin(false)
    saveFlag("repospark-linkedin", false)
  }

  // Dev.to uses an API key. We only remember that it was saved, not the key.
  function saveDevtoKey(e: React.FormEvent) {
    e.preventDefault()
    if (apiKey.trim().length < 8) {
      setError("Please enter a valid Dev.to API key (minimum 8 characters).")
      return
    }
    setError("")
    setDevto(true)
    saveFlag("repospark-devto", true)
    setApiKey("")
  }

  function disconnectDevto() {
    setDevto(false)
    saveFlag("repospark-devto", false)
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 pb-10">
      <div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Link href="/dashboard" className="hover:underline">
            Dashboard
          </Link>
          <span>/</span>
          <span className="text-foreground">Connect Accounts</span>
        </div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          Connect Publishing Channels
        </h1>
        <p className="mt-1 text-sm text-muted-foreground max-w-xl">
          RepoSpark connects to your profiles using secure channels. LinkedIn uses OAuth 2.0 and Dev.to authenticates via your personal extension key.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* LinkedIn */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              <span className="flex items-center gap-2">
                <Link2 className="size-4 text-primary" />
                LinkedIn
              </span>
              {linkedin && (
                <span className="flex items-center gap-1 text-xs font-normal text-primary">
                  <CheckCircle2 className="size-4" /> Connected
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
            <p className="text-xs sm:text-sm">
              Authorize RepoSpark to post approved articles and showcase videos directly to your LinkedIn feed.
            </p>
            {linkedin ? (
              <div className="flex flex-col gap-2 pt-1">
                <div className="flex items-center gap-1.5 text-xs text-emerald-500 font-medium">
                  <ShieldCheck className="size-4" /> Account authorized for publishing
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={disconnectLinkedin}
                  className="h-10 sm:h-9 text-xs w-full"
                >
                  Disconnect account
                </Button>
              </div>
            ) : (
              <Button
                onClick={connectLinkedin}
                disabled={connecting}
                className="h-10 sm:h-9 w-full text-xs font-medium"
              >
                {connecting ? (
                  <>
                    <Loader2 className="mr-1.5 size-4 animate-spin" /> Authorizing with LinkedIn...
                  </>
                ) : (
                  <>
                    <Link2 className="mr-1.5 size-4" /> Connect LinkedIn
                  </>
                )}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Dev.to */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              <span className="flex items-center gap-2">
                <KeyRound className="size-4 text-primary" />
                Dev.to
              </span>
              {devto && (
                <span className="flex items-center gap-1 text-xs font-normal text-primary">
                  <CheckCircle2 className="size-4" /> Connected
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
            {devto ? (
              <div className="flex flex-col gap-2">
                <p className="text-xs sm:text-sm">
                  Your Dev.to API key is saved and verified. Draft posts will publish directly to your Dev.to dashboard.
                </p>
                <div className="flex items-center gap-1.5 text-xs text-emerald-500 font-medium">
                  <ShieldCheck className="size-4" /> API key active
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={disconnectDevto}
                  className="h-10 sm:h-9 text-xs w-full mt-1"
                >
                  Disconnect key
                </Button>
              </div>
            ) : (
              <form onSubmit={saveDevtoKey} className="flex flex-col gap-3">
                <p className="text-xs sm:text-sm">
                  Generate an API key in your Dev.to Settings → Extensions and paste it here.
                </p>
                <Input
                  type="password"
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value)
                    if (error) setError("")
                  }}
                  placeholder="Paste your Dev.to API key"
                  aria-label="Dev.to API key"
                  className="h-10 text-xs sm:text-sm"
                />
                {error && (
                  <div
                    role="alert"
                    className="flex items-center gap-1.5 text-xs text-destructive"
                  >
                    <AlertCircle className="size-3.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                <Button type="submit" size="sm" className="h-10 sm:h-9 w-full text-xs font-medium">
                  Save API key
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Helper footer */}
      <div className="rounded-xl border bg-muted/20 p-4 text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-primary shrink-0" />
          <span>Accounts can be disconnected at any time without leaving stored credentials.</span>
        </div>
        <Button asChild variant="ghost" size="sm" className="h-8 text-xs shrink-0 self-start sm:self-auto">
          <Link href="/review">
            Go to Review <ArrowRight className="ml-1 size-3" />
          </Link>
        </Button>
      </div>
    </div>
  )
}
