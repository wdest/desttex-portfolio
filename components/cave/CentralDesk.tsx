"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";

/**
 * Central futuristic terminal / desk with holographic elements.
 * In public view: a beautiful showpiece.
 * After admin login: transforms into a functional dashboard.
 */
export default function CentralDesk() {
  const groupRef = useRef<THREE.Group>(null);
  const hologramRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    /* Hologram rotation */
    if (hologramRef.current) {
      hologramRef.current.rotation.y = t * 0.3;
    }

    /* Ring pulse */
    if (ringRef.current) {
      const scale = 1 + Math.sin(t * 0.8) * 0.05;
      ringRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -2]}>
      {/* ─── Desk Base ─── */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 0.08, 1.5]} />
        <meshStandardMaterial
          color="#1a1a28"
          roughness={0.3}
          metalness={0.8}
        />
      </mesh>

      {/* ─── Desk Legs ─── */}
      {[
        [-1.3, 0.2, -0.6],
        [1.3, 0.2, -0.6],
        [-1.3, 0.2, 0.6],
        [1.3, 0.2, 0.6],
      ].map((pos, i) => (
        <mesh key={`leg-${i}`} position={pos as [number, number, number]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.4, 8]} />
          <meshStandardMaterial color="#252538" roughness={0.4} metalness={0.9} />
        </mesh>
      ))}

      {/* ─── Monitor Frame ─── */}
      <mesh position={[0, 1.2, -0.5]} castShadow>
        <boxGeometry args={[2.2, 1.2, 0.04]} />
        <meshStandardMaterial
          color="#0d0d14"
          roughness={0.2}
          metalness={0.9}
        />
      </mesh>

      {/* ─── Monitor Screen (emissive) ─── */}
      <mesh position={[0, 1.2, -0.47]}>
        <planeGeometry args={[2, 1]} />
        <meshBasicMaterial color="#080818" />
      </mesh>

      {/* ─── Screen Content — Terminal Text ─── */}
      <Text
        position={[0, 1.4, -0.46]}
        fontSize={0.06}
        color="#00f0ff"
        anchorX="center"
        anchorY="middle"
        maxWidth={1.8}
      >
        {`> DESTTEX SYSTEMS ONLINE
> STATUS: ALL SYSTEMS NOMINAL
> UPTIME: 99.97%
> PROJECTS: 3 ACTIVE`}
      </Text>

      <Text
        position={[0, 1.0, -0.46]}
        fontSize={0.04}
        color="#555570"
        anchorX="center"
        anchorY="middle"
        maxWidth={1.8}
      >
        {`CTRL+SHIFT+D for admin access`}
      </Text>

      {/* ─── Monitor Stand ─── */}
      <mesh position={[0, 0.6, -0.5]}>
        <cylinderGeometry args={[0.04, 0.06, 0.4, 8]} />
        <meshStandardMaterial color="#252538" roughness={0.3} metalness={0.9} />
      </mesh>

      {/* ─── Holographic Ring ─── */}
      <group ref={hologramRef} position={[0, 0.8, 0]}>
        <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.5, 0.008, 16, 64]} />
          <meshBasicMaterial
            color="#00f0ff"
            transparent
            opacity={0.4}
          />
        </mesh>

        {/* Inner ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.35, 0.005, 16, 64]} />
          <meshBasicMaterial
            color="#4d7cff"
            transparent
            opacity={0.25}
          />
        </mesh>

        {/* Floating data cubes */}
        {[0, 1.2, 2.4, 3.6, 4.8].map((angle, i) => (
          <mesh
            key={`cube-${i}`}
            position={[
              Math.cos(angle) * 0.5,
              0.1 + Math.sin(angle * 2) * 0.05,
              Math.sin(angle) * 0.5,
            ]}
          >
            <boxGeometry args={[0.04, 0.04, 0.04]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? "#00f0ff" : "#a855f7"}
              transparent
              opacity={0.6}
            />
          </mesh>
        ))}
      </group>

      {/* ─── Under-desk Glow ─── */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.5, 2]} />
        <meshBasicMaterial
          color="#00f0ff"
          transparent
          opacity={0.03}
        />
      </mesh>

      {/* ─── Keyboard ─── */}
      <mesh position={[0, 0.45, 0.3]}>
        <boxGeometry args={[0.8, 0.02, 0.3]} />
        <meshStandardMaterial
          color="#1a1a28"
          roughness={0.4}
          metalness={0.7}
        />
      </mesh>

      {/* ─── Mouse ─── */}
      <mesh position={[0.6, 0.45, 0.3]}>
        <boxGeometry args={[0.1, 0.02, 0.15]} />
        <meshStandardMaterial
          color="#1a1a28"
          roughness={0.4}
          metalness={0.7}
        />
      </mesh>
    </group>
  );
}
