"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { fetchDoors, DoorData, defaultDoors } from "@/lib/data";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useTheme } from "next-themes";

/* ─── Lazy-load the heavy 3D scene (no SSR) ─── */
const CaveScene = dynamic(() => import("@/components/CaveScene"), {
  ssr: false,
});

export default function HomePage() {
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [activeSection, setActiveSection] = useState(0);
  const [doors, setDoors] = useState<DoorData[]>(defaultDoors);
  const { theme } = useTheme();

  /* Simulated loading progress */
  useEffect(() => {
    let frame: number;
    let current = 0;
    const animate = () => {
      current += (100 - current) * 0.02;
      setProgress(Math.min(Math.round(current), 100));
      if (current < 99) {
        frame = requestAnimationFrame(animate);
      } else {
        setProgress(100);
        setTimeout(() => setLoaded(true), 600);
      }
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  /* Wheel / scroll handler to drive the camera along the spline */
  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      setScrollY((prev) => {
        const next = Math.max(0, Math.min(prev + e.deltaY * 0.001, 1));
        /* Determine active section based on scroll position */
        if (next < 0.15) setActiveSection(0);
        else if (next < 0.4) setActiveSection(1);
        else if (next < 0.65) setActiveSection(2);
        else if (next < 0.85) setActiveSection(3);
        else setActiveSection(4);
        return next;
      });
    },
    []
  );

  useEffect(() => {
    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [handleWheel]);

  /* Fetch doors data */
  useEffect(() => {
    fetchDoors().then(setDoors);
  }, []);

  const sectionLabels = ["Entrance", "Terminal", ...doors.map(d => d.label)];

  return (
    <>
      {/* ═══ Loading Screen ═══ */}
      <div className={`loading-screen ${loaded ? "loaded" : ""}`}>
        <h1
          className="neon-text"
          style={{ fontSize: "28px", letterSpacing: "12px" }}
        >
          DESTTEX
        </h1>
        <p
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            color: "var(--color-text-dim)",
            marginTop: "8px",
            letterSpacing: "4px",
          }}
        >
          INITIALIZING SYSTEMS
        </p>
        <div className="loading-bar-track">
          <div
            className="loading-bar-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            color: "var(--color-text-secondary)",
            marginTop: "12px",
          }}
        >
          {progress}%
        </p>
      </div>

      {/* ═══ Scanline Overlay ═══ */}
      <div className="scanlines" />

      {/* ═══ HUD Corners ═══ */}
      <div className="hud-corner hud-top-left" style={{ opacity: loaded ? 1 : 0, transition: "opacity 1s ease 1s" }}>
        <span style={{ color: "var(--color-neon-cyan)", fontFamily: "var(--font-display)", fontSize: "13px", letterSpacing: "5px" }}>
          DESTTEX
        </span>
        <br />
        <span style={{ color: "var(--color-text-dim)", fontSize: "9px" }}>
          CYBER-CAVE v1.0
        </span>
      </div>

      <div className="hud-corner hud-top-right flex flex-col items-end gap-2" style={{ opacity: loaded ? 1 : 0, transition: "opacity 1s ease 1.2s" }}>
        <a href="/admin" style={{ color: "var(--color-text-dim)", textDecoration: "none", pointerEvents: "auto" }} className="hover:text-[#00f0ff] transition-colors">
          SYS: ONLINE
        </a>
        <ThemeToggle />
      </div>

      <div className="hud-corner hud-bottom-right" style={{ opacity: loaded ? 1 : 0, transition: "opacity 1s ease 1.4s" }}>
        <span style={{ color: "var(--color-text-dim)" }}>
          &#123; {sectionLabels[activeSection]} &#125;
        </span>
      </div>

      {/* ═══ Section Progress Dots ═══ */}
      <div className="progress-track" style={{ opacity: loaded ? 1 : 0, transition: "opacity 1s ease 1.6s" }}>
        {sectionLabels.map((_, i) => (
          <div
            key={i}
            className={`progress-dot ${activeSection === i ? "active" : ""}`}
            onClick={() => {
              const targetScroll = [0, 0.2, 0.45, 0.7, 0.9][i];
              setScrollY(targetScroll);
              setActiveSection(i);
            }}
          />
        ))}
      </div>

      {/* ═══ Scroll Indicator ═══ */}
      {loaded && scrollY < 0.05 && (
        <div className="scroll-indicator">
          <span>Scroll to Enter</span>
          <div className="scroll-chevron" />
        </div>
      )}

      {/* ═══ 3D Canvas ═══ */}
      <div className="canvas-container">
        <CaveScene scrollProgress={scrollY} doors={doors} theme={theme} />
      </div>
    </>
  );
}
