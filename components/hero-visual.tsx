"use client"

import dynamic from "next/dynamic"

// 3D only works in the browser, so it is loaded after the page appears.
const HeroScene = dynamic(() => import("@/components/hero-scene"), {
  ssr: false,
  loading: () => null,
})

export function HeroVisual() {
  return (
    <div
      aria-hidden
      className="h-72 w-full motion-safe:animate-in motion-safe:fade-in motion-safe:duration-1000 sm:h-96"
    >
      <HeroScene />
    </div>
  )
}