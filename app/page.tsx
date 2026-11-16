import Link from "next/link"
import { AlertTriangle, ArrowRight, Check, Loader2 } from "lucide-react"

import { Reveal } from "@/components/reveal"
import { RotatingWord } from "@/components/rotating-word"
import { SmoothScroll } from "@/components/smooth-scroll"
import { Button } from "@/components/ui/button"
import { WordReveal } from "@/components/word-reveal"

// The seven stages, in the same order as the project proposal.
const stages = [
  {
    step: "01",
    title: "Repo Analyzer",
    text: "Reads the README, folder structure and dependencies through the GitHub API.",
  },
  {
    step: "02",
    title: "Content Generation",
    text: "Writes platform-specific drafts for LinkedIn and Dev.to.",
  },
  {
    step: "03",
    title: "Video capture",
    text: "Records the live project and renders a showcase video with Remotion.",
  },
  {
    step: "04",
    title: "Theme suggestions",
    text: "Offers two video themes so you choose the look.",
  },
  {
    step: "05",
    title: "Checker",
    text: "Tests every claim against the repository and sends weak ones back.",
  },
  {
    step: "06",
    title: "Human review",
    text: "You edit, approve or regenerate. Nothing is posted without you.",
  },
  {
    step: "07",
    title: "Publishing",
    text: "Posts through LinkedIn OAuth and your Dev.to API key.",
  },
]

// Facts about how the product works (from the project proposal).
const guarantees = [
  { label: "7 specialised agents", detail: "One job each, coordinated by LangGraph.js" },
  { label: "Every claim checked", detail: "Compared with the repository evidence" },
  { label: "You approve first", detail: "Human review before anything is published" },
  { label: "No passwords stored", detail: "OAuth and API keys only, kept encrypted" },
]

// Fade-in used on the hero. Each element gets its own delay.
const fadeIn =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700"

const delayed = (ms: number) => ({
  animationDelay: `${ms}ms`,
  animationFillMode: "backwards" as const,
})

// A mock of the real app, built from plain HTML so it matches the theme.
function ProductPreview() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card text-left shadow-2xl shadow-primary/10">
      {/* Window bar */}
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="ml-3 truncate font-mono text-xs text-muted-foreground">
          repospark / weather-app / review
        </span>
      </div>

      <div className="grid md:grid-cols-5">
        {/* Left: pipeline progress */}
        <div className="border-b p-4 md:col-span-2 md:border-r md:border-b-0">
          <p className="mb-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Pipeline
          </p>
          <ul className="flex flex-col gap-2.5 text-sm">
            {["Repo Analyzer", "Content Generation", "Video themes"].map(
              (name) => (
                <li key={name} className="flex items-center gap-2">
                  <Check className="size-4 text-primary" />
                  {name}
                </li>
              )
            )}
            <li className="flex items-center gap-2">
              <Loader2 className="size-4 animate-spin text-primary" />
              Checker
            </li>
            <li className="flex items-center gap-2 text-muted-foreground">
              <span className="size-4 rounded-full border" />
              Human review
            </li>
          </ul>
        </div>

        {/* Right: draft and checker results */}
        <div className="flex flex-col gap-4 p-4 md:col-span-3">
          <div>
            <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              LinkedIn draft
            </p>
            <p className="rounded-md border bg-background/50 p-3 text-sm leading-relaxed">
              I just built weather-app with TypeScript and Next.js. It turns
              live forecasts into a clean dashboard. Source is on GitHub.
            </p>
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <div className="flex items-start gap-2 rounded-md border p-2.5">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" />
              <div>
                <p>Written in TypeScript</p>
                <p className="text-xs text-muted-foreground">
                  Found in package.json
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-md border border-destructive/50 bg-destructive/10 p-2.5">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <div>
                <p>Supports Docker deployment</p>
                <p className="text-xs text-muted-foreground">
                  Not found in the repository
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <span className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
              Approve
            </span>
            <span className="rounded-md bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
              Regenerate
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <SmoothScroll />

      {/* Hero */}
      <section className="relative overflow-hidden border-b">
        {/* Grid background that fades out toward the edges */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse at top, black 20%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at top, black 20%, transparent 75%)",
          }}
        />
        {/* Soft indigo glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute top-[-10rem] left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-primary/25 blur-3xl"
        />

        <div className="relative mx-auto flex max-w-5xl flex-col items-center px-4 pt-20 pb-16 text-center sm:pt-28">
          <p
            className={`${fadeIn} rounded-full border bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur`}
            style={delayed(0)}
          >
            Multi-agent content platform for developers
          </p>

          {/* Words slide in, then the last line keeps swapping */}
          <h1 className="mt-6 max-w-3xl text-3xl leading-[1.15] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            <WordReveal text="Turn any GitHub repository into" baseDelay={150} />
            <RotatingWord
              className="text-primary"
              words={["LinkedIn posts", "Dev.to articles", "a showcase video"]}
            />
          </h1>

          <p
            className={`${fadeIn} mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground`}
            style={delayed(700)}
          >
            RepoSpark analyzes your code, drafts LinkedIn and Dev.to content,
            verifies every claim against the repository, and publishes only
            after you approve.
          </p>

          <div
            className={`${fadeIn} mt-8 flex flex-wrap justify-center gap-3`}
            style={delayed(850)}
          >
            <Button asChild className="h-10 px-5">
              <Link href="/login">
                Get Started <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-10 px-5">
              <Link href="#how-it-works">See how it works</Link>
            </Button>
          </div>

          <div
            className={`${fadeIn} mt-14 w-full max-w-4xl`}
            style={delayed(1000)}
          >
            <ProductPreview />
          </div>
        </div>
      </section>

      {/* Guarantees */}
      <section className="border-b">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {guarantees.map((item, index) => (
            <Reveal key={item.label} delay={index * 100}>
              <p className="font-medium">{item.label}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {item.detail}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* The seven stages: cards pin and stack as you scroll */}
      <section id="how-it-works" className="scroll-mt-16">
        <div className="mx-auto max-w-5xl px-4 py-20">
          <Reveal>
            <p className="text-sm font-medium text-primary">How it works</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">
              Seven stages, one pipeline
            </h2>
            <p className="mt-3 max-w-xl text-muted-foreground">
              Each agent hands its notes to the next. The Checker can send work
              back, and nothing is published until you say so.
            </p>
          </Reveal>

          <ol className="mt-12 flex flex-col gap-6 pb-10">
            {stages.map((stage, index) => (
              <li
                key={stage.step}
                className="sticky"
                // Each card sticks a little lower than the one before it,
                // so a strip of every earlier card stays visible.
                style={{ top: `${5 + index * 1.25}rem` }}
              >
                <div className="flex min-h-56 flex-col justify-between rounded-xl border bg-card p-6 shadow-xl shadow-black/10 sm:min-h-64 sm:p-8">
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-5xl font-semibold text-primary/80 sm:text-6xl">
                      {stage.step}
                    </span>
                    <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Stage {index + 1} of 7
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold sm:text-2xl">
                      {stage.title}
                    </h3>
                    <p className="mt-2 max-w-md text-muted-foreground">
                      {stage.text}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="border-t">
        <Reveal className="mx-auto flex max-w-5xl flex-col items-center px-4 py-20 text-center">
          <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance">
            Stop rewriting the same project story on every platform.
          </h2>
          <p className="mt-3 max-w-lg text-muted-foreground">
            Paste a repository link and review honest, evidence-checked drafts
            in minutes.
          </p>
          <Button asChild className="mt-8 h-10 px-5">
            <Link href="/login">
              Get Started <ArrowRight className="size-4" />
            </Link>
          </Button>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>RepoSpark. Final Year Project, Department of Computer Science.</p>
          <p>Lahore Garrison University Lahore</p>
        </div>
      </footer>
    </div>
  )
}