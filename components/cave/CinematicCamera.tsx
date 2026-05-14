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
        new THREE.Vector3(-3, 2, -3),    // Sweeping left towards About/Education
        new THREE.Vector3(0, 2, -5),     // Center (Real Estate)
        new THREE.Vector3(3, 2, -3),     // Sweeping right towards Video/Contact
        new THREE.Vector3(0, 2, -7),     // Closer center view for all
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
        new THREE.Vector3(-5, 1.5, -12), // Look left at the arc
        new THREE.Vector3(0, 1.5, -12),  // Look center
        new THREE.Vector3(5, 1.5, -12),  // Look right at the arc
        new THREE.Vector3(0, 1.5, -12),  // Look back at center doors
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

    // Clamp progress so camera stops moving forward after 1.0
    const clampedProgress = Math.min(scrollProgress, 1.0);

    /* Move camera along the curve */
    const pos = curve.getPointAt(clampedProgress);
    cameraRef.current.position.lerp(pos, 0.1);

    /* Look at target */
    const lookAtPos = lookAtCurve.getPointAt(clampedProgress);
    const targetQuaternion = new THREE.Quaternion().setFromRotationMatrix(
      new THREE.Matrix4().lookAt(
        cameraRef.current.position,
        lookAtPos,
        new THREE.Vector3(0, 1, 0)
      )
    );
    cameraRef.current.quaternion.slerp(targetQuaternion, 0.1);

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
