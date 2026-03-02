// app/sign-up/[[...sign-up]]/page.tsx
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        minHeight: "100dvh",
        background: "#080810",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        padding: "clamp(16px, 4vw, 24px)",
      }}
    >
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)", top: -100, left: -50, filter: "blur(40px)" }} />
        <div style={{ position: "absolute", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)", bottom: 50, right: -50, filter: "blur(40px)" }} />
      </div>
      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 420 }}>
        <SignUp
          appearance={{
            variables: {
              colorBackground: "#0f0f1a",
              colorText: "#ffffff",
              colorTextSecondary: "rgba(255,255,255,0.5)",
              colorInputBackground: "rgba(255,255,255,0.05)",
              colorInputText: "#ffffff",
              colorPrimary: "#a78bfa",
              borderRadius: "16px",
              fontFamily: "'DM Sans', sans-serif",
            },
            elements: {
              card: { border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 25px 60px rgba(0,0,0,0.5)" },
              headerTitle: { fontFamily: "'Syne', sans-serif", fontWeight: 800 },
            },
          }}
        />
      </div>
    </main>
  );
}
