"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertTriangle, Home, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to error reporting service
    console.error(error)
  }, [error])

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <Card className="w-full shadow-lg">
        <CardHeader className="flex flex-col items-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertTriangle className="size-7" />
          </div>
          <CardTitle className="mt-4 text-2xl font-bold">Something went wrong</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 text-sm text-muted-foreground">
          <p className="max-w-xs">
            An unexpected error occurred. You can retry the operation or return to the dashboard.
          </p>
          {error.digest && (
            <p className="font-mono text-xs text-muted-foreground/60">
              Digest: {error.digest}
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button onClick={() => reset()} className="h-10 px-4">
              <RefreshCw className="mr-1.5 size-4" /> Try again
            </Button>
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href="/dashboard">
                <Home className="mr-1.5 size-4" /> Go to Dashboard
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
