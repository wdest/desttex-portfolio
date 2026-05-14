"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Cave environment — procedural rock walls, floor, and ceiling
 * using primitive geometry with dark granite-style materials.
 */
interface CaveEnvironmentProps {
  isLight?: boolean;
}

export default function CaveEnvironment({ isLight }: CaveEnvironmentProps) {
  const groupRef = useRef<THREE.Group>(null);

  /* Subtle cave ambient animation */
  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    // Very subtle rock breathing
    groupRef.current.children.forEach((child, i) => {
      if ((child as THREE.Mesh).isMesh) {
        child.position.y += Math.sin(t * 0.2 + i * 0.5) * 0.0001;
      }
    });
  });

  const rockMaterial = (
    <meshStandardMaterial
      color={isLight ? "#f1f5f9" : "#1a1a24"}
      roughness={0.95}
      metalness={0.05}
      envMapIntensity={0.1}
    />
  );

  const floorMaterial = (
    <meshStandardMaterial
      color={isLight ? "#e2e8f0" : "#111118"}
      roughness={0.9}
      metalness={0.1}
    />
  );

  return (
    <group ref={groupRef}>
      {/* ─── Floor ─── */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.5, -10]}
        receiveShadow
      >
        <planeGeometry args={[30, 60]} />
        {floorMaterial}
      </mesh>

      {/* ─── Ceiling ─── */}
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 6, -10]}
      >
        <planeGeometry args={[28, 60]} />
        <meshStandardMaterial color="#0d0d14" roughness={1} metalness={0} />
      </mesh>

      {/* ─── Curved Hall Walls ─── */}
      {/* Left curved wall */}
      <mesh position={[-8, 2.5, -5]} rotation={[0, Math.PI / 8, 0]} receiveShadow>
        <cylinderGeometry args={[12, 12, 8, 32, 1, true, 0, Math.PI / 3]} />
        <meshStandardMaterial color="#1c2235" roughness={0.7} metalness={0.2} side={THREE.DoubleSide} />
      </mesh>

      {/* Right curved wall */}
      <mesh position={[8, 2.5, -5]} rotation={[0, -Math.PI / 8, 0]} receiveShadow>
        <cylinderGeometry args={[12, 12, 8, 32, 1, true, Math.PI - Math.PI / 3, Math.PI / 3]} />
        <meshStandardMaterial color="#1c2235" roughness={0.7} metalness={0.2} side={THREE.DoubleSide} />
      </mesh>

      {/* ─── Back Wall ─── */}
      <mesh position={[0, 2.5, -13.5]} receiveShadow>
        <boxGeometry args={[22, 8, 0.5]} />
        <meshStandardMaterial color="#161b29" roughness={0.8} metalness={0.1} />
      </mesh>

      {/* ─── Entrance Smooth Arch ─── */}
      {/* Left pillar */}
      <mesh position={[-4, 2.5, 12]} castShadow>
        <cylinderGeometry args={[1.5, 1.5, 7, 32]} />
        {rockMaterial}
      </mesh>
      {/* Right pillar */}
      <mesh position={[4, 2.5, 12]} castShadow>
        <cylinderGeometry args={[1.5, 1.5, 7, 32]} />
        {rockMaterial}
      </mesh>
      {/* Top arch */}
      <mesh position={[0, 6, 12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.5, 1.5, 11, 32]} />
        {rockMaterial}
      </mesh>

      {/* ─── Scattered Smooth Details ─── */}
      {/* Sleek Pillars instead of stalactites */}
      {[...Array(6)].map((_, i) => (
        <mesh
          key={`pillar-${i}`}
          position={[
            Math.sin(i * 1.7) * 6,
            2.5,
            0 - i * 2,
          ]}
        >
          <cylinderGeometry args={[0.2, 0.2, 8, 16]} />
          <meshStandardMaterial color="#2d354a" roughness={0.5} metalness={0.8} />
        </mesh>
      ))}

      {/* Floor rocks */}
      {[...Array(12)].map((_, i) => (
        <mesh
          key={`rock-${i}`}
          position={[
            Math.sin(i * 2.3) * 8,
            -0.2,
            2 - i * 3.2,
          ]}
          rotation={[
            Math.random() * 0.3,
            Math.random() * Math.PI,
            Math.random() * 0.3,
          ]}
          castShadow
        >
          <dodecahedronGeometry args={[0.2 + Math.random() * 0.4, 0]} />
          <meshStandardMaterial
            color="#1e1e2a"
            roughness={0.95}
            metalness={0.05}
          />
        </mesh>
      ))}

      {/* ─── Neon Strip Lights on Walls ─── */}
      {/* Left wall strips */}
      {[0, -10, -20, -30].map((z, i) => (
        <mesh key={`strip-l-${i}`} position={[-9.2, 0.5, z]}>
          <boxGeometry args={[0.05, 0.05, 4]} />
          <meshBasicMaterial color="#00f0ff" transparent opacity={0.3} />
        </mesh>
      ))}
      {/* Right wall strips */}
      {[0, -10, -20, -30].map((z, i) => (
        <mesh key={`strip-r-${i}`} position={[9.2, 0.5, z]}>
          <boxGeometry args={[0.05, 0.05, 4]} />
          <meshBasicMaterial color="#00f0ff" transparent opacity={0.2} />
        </mesh>
      ))}
    </group>
  );
}
