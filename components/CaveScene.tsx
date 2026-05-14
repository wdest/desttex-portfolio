"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import CaveEnvironment from "./cave/CaveEnvironment";
import CinematicCamera from "./cave/CinematicCamera";
import CaveLighting from "./cave/CaveLighting";
import CentralDesk from "./cave/CentralDesk";
import InteractiveDoor from "./cave/InteractiveDoor";
import PostProcessingEffects from "./cave/PostProcessingEffects";
import CameraCompanion from "./cave/CameraCompanion";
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
        
        {/* ─── Camera Companion Orb ─── */}
        <CameraCompanion color={isLight ? "#4d7cff" : "#00f0ff"} />

        {/* ─── Fog for Depth ─── */}
        <fog attach="fog" args={[bgColor, 8, 35]} />

        {/* ─── Lighting Setup ─── */}
        <CaveLighting isLight={isLight} />

        {/* ─── Cave Walls & Floor ─── */}
        <CaveEnvironment isLight={isLight} />

        {/* ─── Central Terminal / Desk ─── */}
        <CentralDesk />

        {/* ─── Interactive Doors / Figures (Carousel) ─── */}
        <group 
          position={[0, 0, -8]} 
          rotation={[0, Math.max(0, scrollProgress - 1) * Math.PI * 0.8, 0]}
        >
          {doors.map((door, i) => {
            // Tighter semi-circle arrangement so they all fit on screen
            const total = doors.length;
            const radius = 6;
            
            // Span from 0.75 PI to 0.25 PI (90 degrees total arc)
            const startAngle = Math.PI * 0.75;
            const endAngle = Math.PI * 0.25;
            const angleStep = total > 1 ? (startAngle - endAngle) / (total - 1) : 0;
            const angle = startAngle - i * angleStep;

            const xPos = Math.cos(angle) * radius * 1.8; // Stretch on X
            // Z position is relative to the group's Z=-8
            const zPos = -Math.sin(angle) * radius;
            const yRot = -(Math.PI / 2 - angle);

            return (
              <InteractiveDoor
                key={door.id}
                position={[xPos, 1.5, zPos]}
                rotation={[0, yRot, 0]}
                label={door.label}
                color={door.color}
                url={door.url}
                geometry={door.geometry}
                model_url={door.model_url}
                doorIndex={i % 3} // for decorative elements
              />
            );
          })}
        </group>

        {/* ─── Post Processing ─── */}
        <PostProcessingEffects />
      </Suspense>
    </Canvas>
  );
}
