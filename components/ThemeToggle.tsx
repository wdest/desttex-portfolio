"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="text-[var(--color-text-dim)] hover:text-[#00f0ff] transition-colors cursor-pointer pointer-events-auto text-xs"
    >
      [ {theme === "dark" ? "LIGHT_MODE" : "DARK_MODE"} ]
    </button>
  );
}
