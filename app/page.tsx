import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// The product story, in the order the agents will run it.
const stages = [
  {
    step: "01",
    title: "Connect",
    text: "Point RepoSpark at a public GitHub repository.",
  },
  {
    step: "02",
    title: "Analyze",
    text: "Agents read the code, the README, and recent commits.",
  },
  {
    step: "03",
    title: "Check claims",
    text: "Statements the copy might make are checked against the repo.",
  },
  {
    step: "04",
    title: "Suggest themes",
    text: "Pick an angle: a launch, a tutorial, or how it was built.",
  },
  {
    step: "05",
    title: "Write captions",
    text: "Draft a LinkedIn post and a Dev.to article from that angle.",
  },
  {
    step: "06",
    title: "Make the video",
    text: "Cut a short showcase that follows the same story.",
  },
  {
    step: "07",
    title: "Publish",
    text: "You review the drafts, then send them out.",
  },
]

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4">
      <section className="py-20 sm:py-28">
        <p className="text-sm font-medium tracking-wide text-primary">
          Multi-agent writing for developers
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Turn a repository into posts and a showcase video.
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
          RepoSpark reads a GitHub project, keeps the story honest, and drafts
          a LinkedIn post, a Dev.to article, and a short video you can publish.
        </p>
        <div className="mt-8">
          <Button asChild className="h-10 px-4">
            <Link href="/login">Get Started</Link>
          </Button>
        </div>
      </section>

      <section className="pb-20" aria-labelledby="pipeline-heading">
        <h2
          id="pipeline-heading"
          className="text-2xl font-semibold tracking-tight"
        >
          Seven stages, one pass
        </h2>
        <p className="mt-2 max-w-xl text-muted-foreground">
          Each stage hands its notes to the next. Nothing is published until
          you say so.
        </p>
        <ol className="mt-8 grid gap-3 sm:grid-cols-2">
          {stages.map((stage) => (
            <li
              key={stage.step}
              className={stage.step === "07" ? "sm:col-span-2" : undefined}
            >
              <Card className="h-full">
                <CardHeader>
                  <p className="font-mono text-xs text-primary">{stage.step}</p>
                  <CardTitle>{stage.title}</CardTitle>
                  <CardDescription>{stage.text}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
