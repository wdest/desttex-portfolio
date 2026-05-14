"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface CameraCompanionProps {
  color?: string;
}

export default function CameraCompanion({ color = "#00f0ff" }: CameraCompanionProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const pointLightRef = useRef<THREE.PointLight>(null);
  const { camera } = useThree();

  // We want the companion to smoothly follow the camera 
  // but stay slightly ahead and to the right of it.
  const targetPos = new THREE.Vector3();
  const offset = new THREE.Vector3(1, -0.5, -3); // Right, down, forward relative to camera

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Calculate target position based on camera's world transform
    targetPos.copy(offset);
    targetPos.applyMatrix4(camera.matrixWorld);

    // Smoothly interpolate current position to target position
    THREE.MathUtils.damp3(meshRef.current.position, targetPos, 4, delta);

    // Add a floating bobbing effect
    const time = state.clock.elapsedTime;
    meshRef.current.position.y += Math.sin(time * 3) * 0.02;

    // Pulse the light
    if (pointLightRef.current) {
      pointLightRef.current.intensity = 1.5 + Math.sin(time * 5) * 0.5;
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.08, 16, 16]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={2}
        toneMapped={false}
      />
      <pointLight ref={pointLightRef} color={color} distance={4} decay={2} />
    </mesh>
  );
}
