// app/layout.tsx
import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Launcher — Your Pocket Universe",
  description: "All your favourite apps in one place",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const clerkAppearance = {
  variables: {
    colorPrimary: "#a78bfa",
    colorPrimaryForeground: "#ffffff",
    colorText: "#ffffff",
    colorTextSecondary: "rgba(255,255,255,0.7)",
    colorBackground: "#0f0f1a",
    colorInputBackground: "rgba(255,255,255,0.06)",
    colorInputText: "#ffffff",
    colorDanger: "#f87171",
    colorDangerForeground: "#ffffff",
    borderRadius: "16px",
    fontFamily: "'DM Sans', sans-serif",
  },
  elements: {
    formButtonPrimary:
      "bg-[#a78bfa] text-white hover:bg-[#8b5cf6] border-0 font-semibold",
    formButtonDanger:
      "bg-[#f87171] text-white hover:bg-[#ef4444] border-0 font-semibold",
    card: "border border-white/10 shadow-xl",
    headerTitle: "text-white font-bold",
    headerSubtitle: "text-white/70",
    socialButtonsBlockButton: "border-white/15 text-white bg-white/5 hover:bg-white/10",
    formFieldLabel: "text-white/80",
    formFieldInput: "bg-white/5 text-white border-white/10",
    footerActionLink: "text-[#a78bfa] hover:text-[#c4b5fd]",
    identityPreviewEditButton: "text-white/80 hover:text-white",
    userButtonPopoverCard: "bg-[#0f0f1a] border border-white/10",
    userButtonPopoverActionButton: "text-white hover:bg-white/10",
    userButtonPopoverActionButtonDanger: "text-[#f87171] hover:bg-red-500/20",
    userButtonPopoverFooter: "hidden",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider appearance={clerkAppearance}>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
