import Link from "next/link"
import { ArrowLeft, FileQuestion, Home } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <Card className="w-full shadow-lg">
        <CardHeader className="flex flex-col items-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <FileQuestion className="size-7 text-primary" />
          </div>
          <CardTitle className="mt-4 text-2xl font-bold">Page Not Found</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 text-sm text-muted-foreground">
          <p className="max-w-xs">
            Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been moved or doesn&apos;t exist.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild className="h-10 px-4">
              <Link href="/dashboard">
                <Home className="mr-1.5 size-4" /> Go to Dashboard
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href="/">
                <ArrowLeft className="mr-1.5 size-4" /> Back to Home
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
