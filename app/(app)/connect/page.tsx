"use client"

import { useEffect, useState } from "react"
import { CheckCircle2, Link2 } from "lucide-react"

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
      setError("Please enter your Dev.to API key.")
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
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Connect accounts
        </h1>
        <p className="text-sm text-muted-foreground">
          RepoSpark never sees your passwords. LinkedIn uses a secure login
          (OAuth) and Dev.to uses an API key.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* LinkedIn */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              LinkedIn
              {linkedin && (
                <span className="flex items-center gap-1 text-xs font-normal text-primary">
                  <CheckCircle2 className="size-4" /> Connected
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
            <p>Sign in with LinkedIn so RepoSpark can post for you.</p>
            {linkedin ? (
              <Button variant="secondary" size="sm" onClick={disconnectLinkedin}>
                Disconnect
              </Button>
            ) : (
              <Button size="sm" onClick={connectLinkedin} disabled={connecting}>
                <Link2 className="size-4" />
                {connecting ? "Connecting..." : "Connect LinkedIn"}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Dev.to */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Dev.to
              {devto && (
                <span className="flex items-center gap-1 text-xs font-normal text-primary">
                  <CheckCircle2 className="size-4" /> Connected
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
            {devto ? (
              <>
                <p>Your API key is saved.</p>
                <Button variant="secondary" size="sm" onClick={disconnectDevto}>
                  Disconnect
                </Button>
              </>
            ) : (
              <form onSubmit={saveDevtoKey} className="flex flex-col gap-3">
                <p>Paste your API key from Dev.to Settings, Extensions.</p>
                <Input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Dev.to API key"
                />
                {error && <p className="text-destructive">{error}</p>}
                <Button type="submit" size="sm">
                  Save key
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}