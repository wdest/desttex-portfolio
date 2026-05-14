"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";

interface CinematicCameraProps {
  scrollProgress: number;
}

/**
 * Cinematic rail camera that follows a CatmullRom spline
 * based on the user's scroll progress (0→1).
 */
export default function CinematicCamera({
  scrollProgress,
}: CinematicCameraProps) {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  /* Define the camera path through the hall */
  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 3, 15),    // Entrance
        new THREE.Vector3(0, 2.5, 8),    // Moving into the hall
        new THREE.Vector3(0, 2, 0),      // Central Hub — desk area
        new THREE.Vector3(-1.5, 2, -4),  // Viewing education door
        new THREE.Vector3(0, 2, -6),     // Viewing real estate door
        new THREE.Vector3(1.5, 2, -4),   // Viewing video lab door
        new THREE.Vector3(0, 2, -7),     // Closer to the doors
      ],
      false,
      "catmullrom",
      0.5
    );
  }, []);

  /* Define look-at targets (where camera looks along the path) */
  const lookAtCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 1.5, -5),   // Looking into the hall
        new THREE.Vector3(0, 1.5, -5),   // Still looking inward
        new THREE.Vector3(0, 1, -8),     // Looking at the desk
        new THREE.Vector3(-3.5, 1.5, -12), // Looking at education door
        new THREE.Vector3(0, 1.5, -12),  // Looking at real estate door
        new THREE.Vector3(3.5, 1.5, -12), // Looking at video lab door
        new THREE.Vector3(0, 1.5, -12),  // Looking at center doors
      ],
      false,
      "catmullrom",
      0.5
    );
  }, []);

  /* Smoothly interpolated scroll value */
  const smoothProgress = useRef(0);

  useFrame(() => {
    if (!cameraRef.current) return;

    /* Smooth the scroll progress for buttery camera movement */
    smoothProgress.current +=
      (scrollProgress - smoothProgress.current) * 0.04;

    const t = smoothProgress.current;
    const position = curve.getPointAt(t);
    const lookAt = lookAtCurve.getPointAt(t);

    cameraRef.current.position.copy(position);
    cameraRef.current.lookAt(lookAt);

    /* Subtle breathing/sway effect */
    const time = performance.now() * 0.001;
    cameraRef.current.position.y += Math.sin(time * 0.5) * 0.015;
    cameraRef.current.position.x += Math.sin(time * 0.3) * 0.008;
  });

  return (
    <PerspectiveCamera
      ref={cameraRef}
      makeDefault
      fov={55}
      near={0.1}
      far={100}
      position={[0, 3, 15]}
    />
  );
}
