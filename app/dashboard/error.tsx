"use client";

import { useEffect } from "react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#080810",
        color: "#fff",
        fontFamily: "'DM Sans', sans-serif",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        textAlign: "center",
      }}
    >
      <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>
        Something went wrong
      </h1>
      <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 14, marginBottom: 24, maxWidth: 400 }}>
        This often happens when the database connection or auth isn’t set up correctly on Vercel. Check that <code style={{ background: "rgba(255,255,255,0.1)", padding: "2px 6px", borderRadius: 4 }}>DATABASE_URL</code> and Clerk keys are set in your project’s Environment Variables.
      </p>
      <button
        onClick={reset}
        style={{
          padding: "12px 24px",
          background: "#a78bfa",
          color: "#fff",
          border: "none",
          borderRadius: 50,
          fontWeight: 600,
          cursor: "pointer",
          fontSize: 14,
        }}
      >
        Try again
      </button>
    </div>
  );
}
