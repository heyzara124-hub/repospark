"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"

// Shared top bar. Dashboard is linked now; its page comes in a later step.
export function SiteHeader() {
  const pathname = usePathname()
  const onDashboard = pathname === "/dashboard"
  const onLogin = pathname === "/login"

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Sparkles className="size-3.5" />
          </span>
          RepoSpark
        </Link>

        <nav className="flex items-center gap-1">
          <ThemeToggle />
          <Button
            asChild
            variant="ghost"
            size="sm"
            className={cn(onDashboard && "bg-muted text-foreground")}
          >
            <Link href="/dashboard" aria-current={onDashboard ? "page" : undefined}>
              Dashboard
            </Link>
          </Button>
          <Button asChild variant={onLogin ? "secondary" : "default"} size="sm">
            <Link href="/login" aria-current={onLogin ? "page" : undefined}>
              Login
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  )
}
