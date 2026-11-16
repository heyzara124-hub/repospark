"use client"

import { useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Float, MeshDistortMaterial } from "@react-three/drei"
import type { Mesh } from "three"

// Slowly rotates whatever shape it is attached to.
function useSpin(speed: number) {
  const ref = useRef<Mesh>(null)
  useFrame((_, delta) => {
    if (!ref.current) return
    ref.current.rotation.x += delta * speed
    ref.current.rotation.y += delta * speed * 1.4
  })
  return ref
}

// Big wobbling blob in the middle
function Blob() {
  const ref = useSpin(0.15)
  return (
    <Float speed={2} floatIntensity={1.2}>
      <mesh ref={ref}>
        <icosahedronGeometry args={[1.3, 4]} />
        <MeshDistortMaterial
          color="#6366f1"
          distort={0.4}
          speed={2}
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>
    </Float>
  )
}

// Ring that orbits near the blob
function Ring() {
  const ref = useSpin(0.4)
  return (
    <Float speed={1.5} floatIntensity={2}>
      <mesh ref={ref} position={[2.4, 1.1, -0.5]}>
        <torusGeometry args={[0.55, 0.18, 24, 64]} />
        <meshStandardMaterial color="#a5b4fc" roughness={0.3} metalness={0.5} />
      </mesh>
    </Float>
  )
}

// Wireframe gem in the corner
function Gem() {
  const ref = useSpin(0.5)
  return (
    <Float speed={2.5} floatIntensity={1.5}>
      <mesh ref={ref} position={[-2.4, -1.1, 0]}>
        <octahedronGeometry args={[0.7]} />
        <meshStandardMaterial color="#818cf8" wireframe />
      </mesh>
    </Float>
  )
}

export default function HeroScene() {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 2]}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 4, 5]} intensity={1.6} />
      <Blob />
      <Ring />
      <Gem />
    </Canvas>
  )
}