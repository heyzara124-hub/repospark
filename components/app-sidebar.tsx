"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Link2, Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/connect", label: "Connect accounts", icon: Link2 },
]

// Left sidebar on desktop, a simple top strip on phones.
export function AppSidebar() {
  const pathname = usePathname()

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col gap-6 border-r p-4 md:flex">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Sparkles className="size-3.5" />
          </span>
          RepoSpark
        </Link>
        <nav className="flex flex-col gap-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                pathname.startsWith(href) && "bg-accent text-accent-foreground"
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Mobile strip */}
      <div className="flex items-center justify-between border-b px-3 py-2 md:hidden">
        <Link
          href="/"
          className="flex items-center gap-1.5 font-semibold tracking-tight text-sm"
        >
          <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Sparkles className="size-3" />
          </span>
          RepoSpark
        </Link>
        <nav className="flex items-center gap-1">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground",
                pathname.startsWith(href) && "bg-accent text-accent-foreground font-medium"
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  )
}
