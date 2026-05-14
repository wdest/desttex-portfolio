"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import CaveEnvironment from "./cave/CaveEnvironment";
import CinematicCamera from "./cave/CinematicCamera";
import CaveLighting from "./cave/CaveLighting";
import CentralDesk from "./cave/CentralDesk";
import InteractiveDoor from "./cave/InteractiveDoor";
import PostProcessingEffects from "./cave/PostProcessingEffects";
import { DoorData } from "@/lib/data";

interface CaveSceneProps {
  scrollProgress: number;
  doors: DoorData[];
  theme?: string;
}

export default function CaveScene({ scrollProgress, doors, theme = "dark" }: CaveSceneProps) {
  const isLight = theme === "light";
  const bgColor = isLight ? "#f8fafc" : "#0f131e";
  return (
    <Canvas
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
      }}
      dpr={[1, 1.5]}
      shadows
      style={{ background: bgColor }}
    >
      <Suspense fallback={null}>
        {/* ─── Cinematic Rail Camera ─── */}
        <CinematicCamera scrollProgress={scrollProgress} />

        {/* ─── Fog for Depth ─── */}
        <fog attach="fog" args={[bgColor, 8, 35]} />

        {/* ─── Lighting Setup ─── */}
        <CaveLighting isLight={isLight} />

        {/* ─── Cave Walls & Floor ─── */}
        <CaveEnvironment isLight={isLight} />

        {/* ─── Central Terminal / Desk ─── */}
        <CentralDesk />

        {/* ─── Interactive Doors ─── */}
        {doors.map((door, i) => {
          // Calculate positions for a side-by-side layout based on index
          // 0: left, 1: center, 2: right
          const xPos = i === 0 ? -3.5 : i === 1 ? 0 : 3.5;
          const zPos = i === 1 ? -12.5 : -12;
          const yRot = i === 0 ? 0.2 : i === 1 ? 0 : -0.2;

          return (
            <InteractiveDoor
              key={door.id}
              position={[xPos, 1.5, zPos]}
              rotation={[0, yRot, 0]}
              label={door.label}
              color={door.color}
              url={door.url}
              doorIndex={i % 3} // for decorative elements
            />
          );
        })}

        {/* ─── Post Processing ─── */}
        <PostProcessingEffects />
      </Suspense>
    </Canvas>
  );
}
