// app/page.tsx
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function HomePage() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <main
      style={{
        minHeight: "100vh",
        minHeight: "100dvh",
        background: "#080810",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'DM Sans', sans-serif",
        color: "#fff",
        padding: "clamp(16px, 4vw, 24px)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Ambient orbs */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)", top: -150, right: -100, filter: "blur(40px)" }} />
        <div style={{ position: "absolute", width: 350, height: 350, borderRadius: "50%", background: "radial-gradient(circle, rgba(236,72,153,0.1) 0%, transparent 70%)", bottom: 0, left: -80, filter: "blur(40px)" }} />
      </div>

      <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: 480, width: "100%" }}>
        <div style={{ fontSize: "clamp(10px, 2.5vw, 11px)", letterSpacing: 4, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", marginBottom: 20 }}>
          ◈ Quick Launcher
        </div>

        <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(28px, 8vw, 64px)", fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, marginBottom: 20 }}>
          Everything{" "}
          <span style={{ display: "block" }}><span style={{ WebkitTextStroke: "1.5px rgba(255,255,255,0.25)", WebkitTextFillColor: "transparent" }}>
            in one place.
          </span></span>
        </h1>

        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "clamp(14px, 3.5vw, 16px)", lineHeight: 1.7, marginBottom: 40 }}>
          YouTube, Swiggy, Gmail, Amazon, WhatsApp — all your favourite apps, one tap away. Sign in to get started.
        </p>

        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/sign-up" style={{
            padding: "clamp(11px, 2.5vw, 13px) clamp(24px, 5vw, 32px)",
            background: "#fff",
            color: "#000",
            borderRadius: 50,
            fontWeight: 700,
            fontSize: "clamp(13px, 2.5vw, 14px)",
            textDecoration: "none",
            transition: "opacity 0.2s",
            letterSpacing: 0.3,
          }}>
            Get Started →
          </Link>
          <Link href="/sign-in" style={{
            padding: "clamp(11px, 2.5vw, 13px) clamp(24px, 5vw, 32px)",
            background: "rgba(255,255,255,0.07)",
            color: "#fff",
            borderRadius: 50,
            fontWeight: 500,
            fontSize: "clamp(13px, 2.5vw, 14px)",
            textDecoration: "none",
            border: "1px solid rgba(255,255,255,0.12)",
            letterSpacing: 0.3,
          }}>
            Sign In
          </Link>
        </div>

        {/* App preview pills */}
        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginTop: "clamp(32px, 8vw, 48px)", opacity: 0.4 }}>
          {["▶ YouTube", "🛵 Swiggy", "🍽 Zomato", "✉ Gmail", "💬 WhatsApp", "a Amazon", "♪ Spotify", "F Flipkart"].map(a => (
            <span key={a} style={{ padding: "5px 12px", background: "rgba(255,255,255,0.06)", borderRadius: 50, fontSize: "clamp(10px, 2vw, 11px)", border: "1px solid rgba(255,255,255,0.08)" }}>
              {a}
            </span>
          ))}
        </div>
      </div>
    </main>
  );
}
