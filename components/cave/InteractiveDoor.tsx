"use client";

import { useRef, useState, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";

interface InteractiveDoorProps {
  position: [number, number, number];
  rotation: [number, number, number];
  label: string;
  color: string;
  doorIndex: number;
  url?: string;
  geometry?: "cylinder" | "box" | "sphere" | "capsule" | "pyramid" | "door" | string;
  model_url?: string;
}

// Sub-component to load GLB models safely
import { useGLTF } from "@react-three/drei";
import React, { Component, ReactNode } from "react";

class ModelErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

import { useMemo } from "react";

function CustomModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  
  const { clonedScene, scale, offsetY } = useMemo(() => {
    // Clone to allow multiple instances of the same model without conflict
    const clone = scene.clone();
    
    // Calculate the bounding box of the original model
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    
    // Auto-scale: target height is 3 units
    const targetHeight = 3.0;
    const s = size.y > 0 ? targetHeight / size.y : 1;
    
    // Auto-center: adjust position so model is centered on X and Z
    // and its bottom rests exactly at Y = 0
    clone.position.x = -center.x;
    clone.position.y = -box.min.y;
    clone.position.z = -center.z;
    
    // Since we scale the group by 's', the bottom of the group will be at 0.
    // However, the default door geometry is positioned at [0, 0, 0] and has a height of 3.
    // A boxGeometry is centered at its origin. So its bottom is at -1.5.
    // To match the exact vertical placement of the default door (which hangs between y= -1.5 and y= 1.5),
    // we should shift our group down by 1.5.
    return { clonedScene: clone, scale: s, offsetY: -1.5 };
  }, [scene]);

  return (
    <group scale={scale} position={[0, offsetY, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
}

/**
 * Interactive door embedded in cave walls.
 * - Hover: door opens slightly, light emits from crack, label appears
 * - Click: camera zooms into the door (transition effect)
 */
export default function InteractiveDoor({
  position,
  rotation,
  label,
  color,
  doorIndex,
  url,
  geometry = "door",
  model_url,
}: InteractiveDoorProps) {
  const groupRef = useRef<THREE.Group>(null);
  const doorRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.PointLight>(null);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  /* Door opening angle */
  const doorAngle = useRef(0);
  /* Glow intensity */
  const glowIntensity = useRef(0);

  const handlePointerEnter = useCallback(() => {
    setHovered(true);
    document.body.style.cursor = "pointer";
  }, []);

  const handlePointerLeave = useCallback(() => {
    setHovered(false);
    document.body.style.cursor = "default";
  }, []);

  const handleClick = useCallback(() => {
    setClicked(true);
    console.log(`Door clicked: ${label}, navigating to ${url}`);
    
    // Zoom transition simulation
    setTimeout(() => {
      setClicked(false);
      if (url) {
        window.location.href = url;
      }
    }, 1000);
  }, [label, url]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    /* Smoothly open/close door on hover */
    const targetAngle = hovered ? -0.4 : 0;
    doorAngle.current += (targetAngle - doorAngle.current) * 0.06;
    
    if (doorRef.current) {
      if (geometry === "door" || !geometry) {
        doorRef.current.rotation.y = doorAngle.current;
      } else {
        // For other geometries, rotate continuously and scale up slightly on hover
        doorRef.current.rotation.y += 0.01;
        doorRef.current.rotation.x += 0.005;
        const targetScale = hovered ? 1.1 : 1;
        doorRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
      }
    }

    /* Glow intensity */
    const targetGlow = hovered ? 3 : 0.3;
    glowIntensity.current += (targetGlow - glowIntensity.current) * 0.08;
    if (glowRef.current) {
      glowRef.current.intensity =
        glowIntensity.current + Math.sin(t * 2) * 0.3;
    }
  });

  /* Door accent colors per type */
  const accentMaterial = (
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={0.3}
      roughness={0.3}
      metalness={0.7}
    />
  );

  const renderCustomGeometry = () => {
    switch (geometry) {
      case "box": return <boxGeometry args={[1.5, 1.5, 1.5]} />;
      case "sphere": return <sphereGeometry args={[1, 32, 32]} />;
      case "capsule": return <capsuleGeometry args={[0.5, 1, 4, 16]} />;
      case "pyramid": return <coneGeometry args={[1, 2, 4]} />;
      case "cylinder": return <cylinderGeometry args={[1, 1, 2, 32]} />;
      default: return <boxGeometry args={[1.5, 1.5, 1.5]} />;
    }
  };

  const isDoor = geometry === "door" || !geometry;

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      {/* ─── Door Frame ─── */}
      {isDoor && (
        <>
          {/* Left frame */}
          <mesh position={[-1.05, 0, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 3, 16]} />
            <meshStandardMaterial color="#2d354a" roughness={0.3} metalness={0.9} />
          </mesh>
          {/* Right frame */}
          <mesh position={[1.05, 0, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 3, 16]} />
            <meshStandardMaterial color="#2d354a" roughness={0.3} metalness={0.9} />
          </mesh>
          {/* Top frame */}
          <mesh position={[0, 1.55, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.08, 0.08, 2.26, 16]} />
            <meshStandardMaterial color="#2d354a" roughness={0.3} metalness={0.9} />
          </mesh>

          {/* ─── Accent line on top ─── */}
          <mesh position={[0, 1.62, 0.05]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 2, 16]} />
            {accentMaterial}
          </mesh>
        </>
      )}

      {/* ─── Main Panel / Figure ─── */}
      <group position={isDoor ? [-1, 0, 0] : [0, 0, 0]}>
        <mesh
          ref={doorRef}
          position={isDoor ? [1, 0, 0] : [0, 0, 0]}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onClick={handleClick}
          castShadow
        >
          {model_url && model_url.trim() !== "" ? (
            <ModelErrorBoundary fallback={renderCustomGeometry()}>
              <CustomModel url={model_url} />
            </ModelErrorBoundary>
          ) : isDoor ? (
            <boxGeometry args={[2, 3, 0.04]} />
          ) : (
            renderCustomGeometry()
          )}
          
          <meshStandardMaterial
            color={isDoor ? "#1c2235" : color}
            roughness={0.2}
            metalness={isDoor ? 0.9 : 0.4}
            transparent
            opacity={0.95}
            emissive={isDoor ? "#000000" : color}
            emissiveIntensity={isDoor ? 0 : 0.2}
          />
        </mesh>
      </group>

      {/* ─── Light Behind Object ─── */}
      <pointLight
        ref={glowRef}
        position={[0, 0.5, -0.5]}
        color={color}
        intensity={0.3}
        distance={5}
        decay={2}
      />

      {/* ─── Floor Light Spill ─── */}
      <mesh
        position={[0, -1.49, 0.3]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[2.5, 1.5]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={hovered ? 0.08 : 0.02}
        />
      </mesh>

      {/* ─── Door Label (3D Text) ─── */}
      <Text
        position={[0, 2, 0.2]}
        fontSize={0.15}
        color={color}
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.15}
        fillOpacity={hovered ? 1 : 0}
      >
        {label.toUpperCase()}
      </Text>

      {/* ─── Decorative Elements Based on Door Type ─── */}
      {doorIndex === 0 && (
        /* Education: Floating formula symbols */
        <>
          {["∑", "∫", "π", "Δ"].map((sym, i) => (
            <Text
              key={`sym-${i}`}
              position={[
                -0.8 + i * 0.5,
                2.3 + Math.sin(i * 1.5) * 0.2,
                0.3,
              ]}
              fontSize={0.12}
              color="#00f0ff"
              anchorX="center"
              anchorY="middle"
              fillOpacity={0.3}
            >
              {sym}
            </Text>
          ))}
        </>
      )}

      {doorIndex === 1 && (
        /* Real Estate: Warm light strips */
        <>
          {[0.3, 0.8, 1.3].map((y, i) => (
            <mesh key={`strip-${i}`} position={[1.1, y - 0.5, 0]}>
              <boxGeometry args={[0.02, 0.3, 0.02]} />
              <meshBasicMaterial color="#ff6b35" transparent opacity={0.5} />
            </mesh>
          ))}
        </>
      )}

      {doorIndex === 2 && (
        /* Video Lab: RGB strips */
        <>
          {[
            { pos: [-1.1, 0, 0] as [number, number, number], c: "#ff0040" },
            { pos: [-1.1, 0.5, 0] as [number, number, number], c: "#00ff80" },
            { pos: [-1.1, 1, 0] as [number, number, number], c: "#0080ff" },
          ].map((strip, i) => (
            <mesh key={`rgb-${i}`} position={strip.pos}>
              <boxGeometry args={[0.02, 0.3, 0.02]} />
              <meshBasicMaterial color={strip.c} transparent opacity={0.6} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
}
