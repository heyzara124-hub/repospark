"use client"

import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"

// Swaps through a list of phrases, each sliding up into place.
export function RotatingWord({
  words,
  className,
}: {
  words: string[]
  className?: string
}) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(
      () => setIndex((current) => (current + 1) % words.length),
      2600
    )
    return () => clearInterval(id)
  }, [words.length])

  return (
    <span className={cn("block h-[1.25em] overflow-hidden", className)}>
      {/* A new key restarts the animation for every phrase */}
      <span
        key={index}
        className="block motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-full motion-safe:duration-500"
      >
        {words[index]}
      </span>
    </span>
  )
}
