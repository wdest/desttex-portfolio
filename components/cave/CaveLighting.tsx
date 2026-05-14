"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Cinematic cave lighting — volumetric spotlights, ambient fill,
 * and pulsing neon accent lights.
 */
interface CaveLightingProps {
  isLight?: boolean;
}

export default function CaveLighting({ isLight }: CaveLightingProps) {
  const spotRef1 = useRef<THREE.SpotLight>(null);
  const spotRef2 = useRef<THREE.SpotLight>(null);
  const pointRef1 = useRef<THREE.PointLight>(null);
  const pointRef2 = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    /* Subtle pulsing on accent lights */
    if (pointRef1.current) {
      pointRef1.current.intensity = 2 + Math.sin(t * 0.8) * 0.5;
    }
    if (pointRef2.current) {
      pointRef2.current.intensity = 1.5 + Math.sin(t * 0.6 + 1) * 0.4;
    }

    /* Slight spotlight sway */
    if (spotRef1.current) {
      spotRef1.current.target.position.x = Math.sin(t * 0.2) * 0.5;
      spotRef1.current.target.updateMatrixWorld();
    }
  });

  return (
    <>
      {/* ─── Global Ambient — softer and brighter ─── */}
      <ambientLight 
        intensity={isLight ? 0.8 : 0.3} 
        color={isLight ? "#e2e8f0" : "#2c3552"} 
      />

      {/* ─── Main overhead spot on desk area ─── */}
      <spotLight
        ref={spotRef1}
        position={[0, 6, -2]}
        angle={0.5}
        penumbra={0.9}
        intensity={2.5}
        color="#4d7cff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0001}
      />

      {/* ─── Secondary spot for depth ─── */}
      <spotLight
        ref={spotRef2}
        position={[0, 5, -12]}
        angle={0.8}
        penumbra={1}
        intensity={1.5}
        color="#a855f7"
        castShadow
      />

      {/* ─── Entrance backlight ─── */}
      <spotLight
        position={[0, 4, 15]}
        angle={0.6}
        penumbra={1}
        intensity={2}
        color="#18233a"
        target-position={[0, 0, 0]}
      />

      {/* ─── Neon cyan accent (desk area) ─── */}
      <pointLight
        ref={pointRef1}
        position={[0, 0.5, -2]}
        intensity={1.5}
        color="#00f0ff"
        distance={8}
        decay={2}
      />

      {/* ─── Purple accent (doors area) ─── */}
      <pointLight
        ref={pointRef2}
        position={[3.5, 1, -11]}
        intensity={1.2}
        color="#a855f7"
        distance={8}
        decay={2}
      />

      {/* ─── Cyan accent (doors area) ─── */}
      <pointLight
        position={[-3.5, 1, -11]}
        intensity={1}
        color="#00f0ff"
        distance={8}
        decay={2}
      />

      {/* ─── Center Warm accent ─── */}
      <pointLight
        position={[0, 1, -11]}
        intensity={1}
        color="#ff6b35"
        distance={8}
        decay={2}
      />

      {/* ─── Rim lights for wall definition ─── */}
      <pointLight
        position={[-9, 2, -5]}
        intensity={0.3}
        color="#00f0ff"
        distance={5}
        decay={2}
      />
      <pointLight
        position={[9, 2, -5]}
        intensity={0.3}
        color="#00f0ff"
        distance={5}
        decay={2}
      />
    </>
  );
}
