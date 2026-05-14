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
        const next = Math.max(0, Math.min(prev + e.deltaY * 0.001, 2.5));
        
        // Dynamic section calculation
        // Total sections = 2 (Entrance, Terminal) + number of doors
        // We use functional state update, but we need the current doors length.
        // It's safer to use the effect dependency below if we want exact mapping,
        // but since setScrollY runs in an effect closure, we will handle activeSection in a separate effect.
        return next;
      });
    },
    []
  );

  // Determine active section based on scrollY and doors count
  useEffect(() => {
    const totalSections = 2 + doors.length;
    const interval = 1.0 / totalSections;
    const currentSection = Math.min(Math.floor(scrollY / interval), totalSections - 1);
    setActiveSection(currentSection);
  }, [scrollY, doors.length]);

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
              const totalSections = sectionLabels.length;
              // targetScroll maps 0 to totalSections-1 into 0.0 to 0.9 range
              // We'll leave a little buffer at the end so it doesn't hit absolute 1.0 if not needed,
              // but spreading evenly is fine.
              const targetScroll = i === totalSections - 1 ? 0.99 : (i / totalSections);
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
