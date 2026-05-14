import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "desttex — Cyber-Cave Portfolio",
  description:
    "High-end immersive 3D portfolio and personal command center by desttex. Education, Real Estate, and Video Production portals.",
  keywords: [
    "desttex",
    "portfolio",
    "3D",
    "WebGL",
    "developer",
    "fullstack",
  ],
  openGraph: {
    title: "desttex — Cyber-Cave Portfolio",
    description: "An immersive 3D portfolio experience.",
    type: "website",
    url: "https://desttex.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Orbitron:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[var(--color-cave-dark)] text-[var(--color-text-primary)]">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
