"use client";
// components/LauncherClient.tsx
import { useState, useEffect, useRef, useCallback } from "react";
import { UserButton, useUser } from "@clerk/nextjs";

type AppItem = {
  name: string;
  icon: string;
  color: string;
  url: string;
  desc: string;
};

const apps: { category: string; items: AppItem[] }[] = [
  {
    category: "Entertainment",
    items: [
      { name: "YouTube", icon: "▶", color: "#FF0000", url: "https://youtube.com", desc: "Watch videos" },
      { name: "Netflix", icon: "N", color: "#E50914", url: "https://netflix.com", desc: "Stream movies" },
      { name: "Spotify", icon: "♪", color: "#1DB954", url: "https://spotify.com", desc: "Music & podcasts" },
      { name: "Hotstar", icon: "★", color: "#00b4e3", url: "https://hotstar.com", desc: "Live sports & shows" },
    ],
  },
  {
    category: "Food & Delivery",
    items: [
      { name: "Swiggy", icon: "🛵", color: "#FC8019", url: "https://swiggy.com", desc: "Food delivery" },
      { name: "Zomato", icon: "🍽", color: "#E23744", url: "https://zomato.com", desc: "Discover restaurants" },
      { name: "Blinkit", icon: "⚡", color: "#F8C200", url: "https://blinkit.com", desc: "Instant grocery" },
      { name: "BigBasket", icon: "🛒", color: "#84C225", url: "https://bigbasket.com", desc: "Fresh groceries" },
    ],
  },
  {
    category: "Productivity",
    items: [
      { name: "Gmail", icon: "✉", color: "#EA4335", url: "https://gmail.com", desc: "Email" },
      { name: "Drive", icon: "△", color: "#4285F4", url: "https://drive.google.com", desc: "Cloud storage" },
      { name: "Notion", icon: "◻", color: "#ffffff", url: "https://notion.so", desc: "Notes & docs" },
      { name: "Calendar", icon: "📅", color: "#4285F4", url: "https://calendar.google.com", desc: "Manage schedule" },
    ],
  },
  {
    category: "Social & Chat",
    items: [
      { name: "WhatsApp", icon: "💬", color: "#25D366", url: "https://web.whatsapp.com", desc: "Messaging" },
      { name: "Instagram", icon: "◎", color: "#E1306C", url: "https://instagram.com", desc: "Photos & reels" },
      { name: "Twitter / X", icon: "✕", color: "#ffffff", url: "https://x.com", desc: "Trending news" },
      { name: "LinkedIn", icon: "in", color: "#0A66C2", url: "https://linkedin.com", desc: "Professional network" },
    ],
  },
  {
    category: "Shopping",
    items: [
      { name: "Amazon", icon: "a", color: "#FF9900", url: "https://amazon.in", desc: "Shop everything" },
      { name: "Flipkart", icon: "F", color: "#2874F0", url: "https://flipkart.com", desc: "Indian shopping" },
      { name: "Meesho", icon: "M", color: "#f43397", url: "https://meesho.com", desc: "Fashion & more" },
      { name: "AJIO", icon: "AJ", color: "#FF6B35", url: "https://ajio.com", desc: "Trending fashion" },
    ],
  },
  {
    category: "Finance & Travel",
    items: [
      { name: "GPay", icon: "G", color: "#4285F4", url: "https://pay.google.com", desc: "Payments & UPI" },
      { name: "PhonePe", icon: "Pe", color: "#a855f7", url: "https://phonepe.com", desc: "UPI & bills" },
      { name: "MakeMyTrip", icon: "✈", color: "#e81f5a", url: "https://makemytrip.com", desc: "Book travel" },
      { name: "Ola", icon: "🚗", color: "#25be39", url: "https://olacabs.com", desc: "Cab booking" },
    ],
  },
];

const allApps: AppItem[] = apps.flatMap((c) => c.items);

function getAppByName(name: string): AppItem | undefined {
  return allApps.find((a) => a.name === name);
}

const KEYBOARD_SHORTCUTS: Record<string, { name: string; url: string }> = {
  Y: { name: "YouTube", url: "https://youtube.com" },
  N: { name: "Netflix", url: "https://netflix.com" },
  S: { name: "Swiggy", url: "https://swiggy.com" },
  Z: { name: "Zomato", url: "https://zomato.com" },
  G: { name: "Gmail", url: "https://gmail.com" },
  W: { name: "WhatsApp", url: "https://web.whatsapp.com" },
  I: { name: "Instagram", url: "https://instagram.com" },
  A: { name: "Amazon", url: "https://amazon.in" },
  F: { name: "Flipkart", url: "https://flipkart.com" },
  P: { name: "PhonePe", url: "https://phonepe.com" },
  T: { name: "Twitter / X", url: "https://x.com" },
  O: { name: "Ola", url: "https://olacabs.com" },
};

interface DBUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  imageUrl: string | null;
  createdAt: Date;
}

interface LauncherClientProps {
  user: DBUser;
  initialFavourites?: string[];
  initialRecentApps?: string[];
}

export default function LauncherClient({
  user,
  initialFavourites = [],
  initialRecentApps = [],
}: LauncherClientProps) {
  const { user: clerkUser } = useUser();
  const [search, setSearch] = useState("");
  const [hovered, setHovered] = useState<string | null>(null);
  const [time, setTime] = useState<Date | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [clicked, setClicked] = useState<string | null>(null);
  const [greeting, setGreeting] = useState("");
  const [mounted, setMounted] = useState(false);
  const [favourites, setFavourites] = useState<Set<string>>(
    () => new Set(initialFavourites)
  );
  const [recentApps, setRecentApps] = useState<string[]>(initialRecentApps);
  const [toast, setToast] = useState<{ message: string; show: boolean }>({
    message: "",
    show: false,
  });
  const [shortcutsBarVisible, setShortcutsBarVisible] = useState(true);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    const now = new Date();
    setTime(now);
    const h = now.getHours();
    if (h < 12) setGreeting("Good morning");
    else if (h < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, [mounted]);

  const recordRecent = useCallback(async (appName: string) => {
    try {
      await fetch("/api/recent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appName }),
      });
      setRecentApps((prev) => {
        const next = [appName, ...prev.filter((n) => n !== appName)];
        return next.slice(0, 5);
      });
    } catch {
      // ignore
    }
  }, []);

  const toggleFavourite = useCallback(async (appName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch("/api/favourites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appName }),
      });
      const data = (await res.json()) as { favourited?: boolean };
      setFavourites((prev) => {
        const next = new Set(prev);
        if (data.favourited) next.add(appName);
        else next.delete(appName);
        return next;
      });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = document.activeElement;
      if (searchInputRef.current && target === searchInputRef.current) return;
      const key = e.key.toUpperCase();
      const shortcut = KEYBOARD_SHORTCUTS[key];
      if (!shortcut) return;
      e.preventDefault();
      setToast({ message: `Opening ${shortcut.name}...`, show: true });
      window.open(shortcut.url, "_blank");
      recordRecent(shortcut.name);
      setTimeout(() => setToast((t) => ({ ...t, show: false })), 1500);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mounted, recordRecent]);

  const categories = ["All", ...apps.map((c) => c.category)];

  const filtered = (() => {
    if (search)
      return [
        {
          category: "Search Results",
          items: allApps.filter((a) =>
            a.name.toLowerCase().includes(search.toLowerCase())
          ),
        },
      ];
    if (activeCategory === "All") return apps;
    return apps.filter((c) => c.category === activeCategory);
  })();

  const favouriteApps = allApps.filter((a) => favourites.has(a.name));

  const handleClick = (app: AppItem) => {
    setClicked(app.name);
    recordRecent(app.name);
    setTimeout(() => {
      setClicked(null);
      window.open(app.url, "_blank");
    }, 280);
  };

  // Use only server-passed user until mounted to avoid hydration mismatch (useUser can differ on client)
  const displayName = mounted
    ? (user.firstName || clerkUser?.firstName || user.email.split("@")[0])
    : (user.firstName || user.email.split("@")[0]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#080810",
        fontFamily: "'DM Sans', sans-serif",
        color: "#fff",
        overflowX: "hidden",
      }}
    >
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=Syne:wght@700;800&display=swap');

        .app-card {
          position: relative;
          border-radius: 22px;
          padding: 18px 12px 14px;
          cursor: pointer;
          transition: transform 0.25s cubic-bezier(.34,1.56,.64,1), box-shadow 0.25s ease, background 0.2s;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.05);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          background: rgba(255,255,255,0.03);
          user-select: none;
          min-width: 0;
        }
        @media (max-width: 480px) {
          .app-card { padding: 14px 8px 10px; border-radius: 18px; gap: 6px; }
          .app-card .icon-wrap { width: 44px; height: 44px; font-size: 18px; border-radius: 12px; }
          .app-card .app-name { font-size: 10px; }
        }
        @media (max-width: 360px) {
          .app-card { padding: 12px 6px 8px; border-radius: 16px; }
          .app-card .icon-wrap { width: 40px; height: 40px; font-size: 16px; }
          .app-card .app-name { font-size: 9px; }
        }
        .app-card:hover {
          transform: translateY(-8px) scale(1.04);
          background: rgba(255,255,255,0.07);
          border-color: rgba(255,255,255,0.12);
        }
        @media (hover: none) {
          .app-card:active { transform: scale(0.96); }
        }
        .app-card.clicked {
          transform: scale(0.92) !important;
          transition: transform 0.1s ease !important;
        }
        .glow-layer {
          position: absolute; inset: 0; opacity: 0;
          transition: opacity 0.3s; pointer-events: none; border-radius: 22px;
        }
        .app-card:hover .glow-layer { opacity: 1; }

        .icon-wrap {
          width: 52px; height: 52px; border-radius: 15px;
          display: flex; align-items: center; justify-content: center;
          font-size: 20px; font-weight: 800;
          transition: transform 0.25s cubic-bezier(.34,1.56,.64,1);
          position: relative; z-index: 1; flex-shrink: 0;
        }
        .app-card:hover .icon-wrap { transform: scale(1.15) rotate(-5deg); }
        .app-card.clicked .icon-wrap { transform: scale(0.88); }

        .app-name {
          font-size: 11px; font-weight: 500; text-align: center;
          color: rgba(255,255,255,0.7); z-index: 1; line-height: 1.3;
          transition: color 0.2s;
        }
        .app-card:hover .app-name { color: #fff; }

        .app-desc {
          font-size: 9px; color: rgba(255,255,255,0.35);
          text-align: center; z-index: 1; overflow: hidden;
          max-height: 0; transition: max-height 0.2s ease, opacity 0.2s; opacity: 0;
        }
        .app-card:hover .app-desc { max-height: 18px; opacity: 1; }

        .launch-dot {
          position: absolute; top: 9px; right: 9px;
          width: 6px; height: 6px; border-radius: 50%;
          background: #22c55e; z-index: 2;
          opacity: 0; transition: opacity 0.2s;
        }
        .app-card:hover .launch-dot { opacity: 1; }

        .cat-btn {
          padding: 6px 14px; border-radius: 50px;
          border: 1px solid rgba(255,255,255,0.08);
          background: transparent; color: rgba(255,255,255,0.4);
          cursor: pointer; font-size: 12px; font-family: 'DM Sans', sans-serif;
          transition: all 0.2s; white-space: nowrap; letter-spacing: 0.3px;
          flex-shrink: 0;
        }
        @media (max-width: 480px) { .cat-btn { padding: 6px 12px; font-size: 11px; } }
        .cat-btn:hover { color: rgba(255,255,255,0.8); border-color: rgba(255,255,255,0.2); }
        .cat-btn.active { background: rgba(255,255,255,0.12); color: #fff; border-color: rgba(255,255,255,0.2); font-weight: 600; }

        .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 12px; }
        @media (max-width: 600px) { .grid { grid-template-columns: repeat(auto-fill, minmax(90px, 1fr)); gap: 10px; } }
        @media (max-width: 480px) { .grid { grid-template-columns: repeat(3, 1fr); gap: 10px; min-width: 0; } }
        @media (max-width: 360px) { .grid { grid-template-columns: repeat(3, 1fr); gap: 8px; } }

        .section-fade { animation: fadeUp 0.35s ease both; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        .search-box {
          width: 100%; padding: 11px 18px 11px 42px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09);
          border-radius: 50px; color: #fff; font-size: 13px;
          font-family: 'DM Sans', sans-serif; outline: none; transition: all 0.2s;
        }
        @media (max-width: 480px) {
          .search-box { padding: 10px 14px 10px 38px; font-size: 16px; }
        }
        .search-box:focus { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.2); }
        .search-box::placeholder { color: rgba(255,255,255,0.25); }

        .user-panel {
          display: flex; align-items: center; gap: 10px;
          padding: 8px 14px 8px 10px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 50px;
          min-width: 0;
        }
        @media (max-width: 480px) {
          .user-panel { padding: 6px 10px 6px 8px; gap: 8px; }
          .user-panel > div:last-child { min-width: 0; overflow: hidden; }
          .user-panel .user-email { font-size: 9px; overflow: hidden; text-overflow: ellipsis; max-width: 100px; }
        }
        .star-btn {
          position: absolute; top: 9px; left: 9px; z-index: 3;
          width: 28px; height: 28px; min-width: 28px; min-height: 28px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          background: rgba(0,0,0,0.4); border: none; cursor: pointer;
          color: rgba(255,255,255,0.6); font-size: 12px;
          opacity: 0; transition: opacity 0.2s;
        }
        @media (max-width: 480px) { .star-btn { top: 6px; left: 6px; width: 26px; height: 26px; min-width: 26px; min-height: 26px; } }
        .app-card:hover .star-btn { opacity: 1; }
        @media (hover: none) { .star-btn { opacity: 0.85; } }
        .star-btn.favourited { opacity: 1; color: #facc15; }
        .app-card-fav .glow-layer { opacity: 1; }
        .app-card-fav { border-color: rgba(250,204,21,0.35); box-shadow: 0 0 20px rgba(250,204,21,0.15); }
        .app-card-fav:hover { border-color: rgba(250,204,21,0.5); box-shadow: 0 0 28px rgba(250,204,21,0.25); }
        .recent-badge {
          position: absolute; top: 9px; right: 9px; z-index: 2;
          font-size: 10px; color: rgba(255,255,255,0.5);
        }
        .toast-float {
          position: fixed; bottom: 90px; left: 50%; transform: translateX(-50%);
          padding: 10px 20px; border-radius: 12px;
          background: rgba(15,15,26,0.95); border: 1px solid rgba(255,255,255,0.1);
          color: #fff; font-size: 13px; z-index: 50;
          opacity: 0; transition: opacity 0.3s;
          max-width: calc(100vw - 32px);
        }
        @media (max-width: 480px) {
          .toast-float { bottom: 72px; padding: 8px 16px; font-size: 12px; }
        }
        .toast-float.show { opacity: 1; }
        .shortcuts-bar {
          position: fixed; bottom: 0; left: 0; right: 0; z-index: 40;
          padding: 10px 16px 12px; padding-bottom: calc(12px + env(safe-area-inset-bottom));
          background: rgba(8,8,16,0.95);
          border-top: 1px solid rgba(255,255,255,0.08);
          overflow-x: auto; display: flex; gap: 8px; align-items: center;
          flex-wrap: nowrap; -webkit-overflow-scrolling: touch;
        }
        .shortcuts-bar::-webkit-scrollbar { height: 4px; }
        .shortcut-pill {
          flex-shrink: 0; padding: 6px 12px; border-radius: 50px;
          background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
          color: rgba(255,255,255,0.8); font-size: 11px;
        }
        @media (max-width: 480px) { .shortcut-pill { padding: 5px 10px; font-size: 10px; } }
        .shortcut-toggle {
          position: fixed; bottom: 12px; right: 20px; z-index: 41;
          bottom: calc(12px + env(safe-area-inset-bottom));
          right: max(20px, env(safe-area-inset-right));
          width: 40px; height: 40px; min-width: 40px; min-height: 40px; border-radius: 50%;
          background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12);
          color: #fff; cursor: pointer; font-size: 18px;
          display: flex; align-items: center; justify-content: center;
        }
        .launcher-main {
          position: relative; z-index: 1; max-width: 780px; margin: 0 auto;
          padding: 32px 20px 100px;
        }
        @media (max-width: 600px) { .launcher-main { padding: 24px 16px 100px; } }
        @media (max-width: 480px) { .launcher-main { padding: 20px 12px 90px; } }
        @media (max-width: 360px) { .launcher-main { padding: 16px 10px 85px; } }
        .launcher-header {
          display: flex; justify-content: space-between; align-items: flex-start;
          margin-bottom: 32px; flex-wrap: wrap; gap: 16px;
        }
        @media (max-width: 600px) {
          .launcher-header { flex-direction: column; align-items: stretch; margin-bottom: 24px; gap: 12px; }
          .launcher-header .header-right { flex-direction: row; align-items: center; justify-content: space-between; }
        }
        @media (max-width: 480px) { .launcher-header { margin-bottom: 20px; gap: 10px; } }
      `}</style>

      {/* Ambient orbs */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)", top: -150, right: -100, filter: "blur(40px)" }} />
        <div style={{ position: "absolute", width: 350, height: 350, borderRadius: "50%", background: "radial-gradient(circle, rgba(236,72,153,0.08) 0%, transparent 70%)", bottom: 0, left: -80, filter: "blur(40px)" }} />
      </div>

      <div className="launcher-main">

        {/* Header */}
        <div className="launcher-header">
          <div>
            <div style={{ fontSize: 10, letterSpacing: 3, color: "rgba(255,255,255,0.25)", textTransform: "uppercase", marginBottom: 6 }}>
              ◈ Quick Launcher
            </div>
            <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(20px, 4vw, 34px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: -1 }}>
              {mounted ? greeting : "\u00A0"},&nbsp;
              <span style={{ background: "linear-gradient(90deg, #a78bfa, #ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {displayName}
              </span>
              &nbsp;👋
            </h1>
            <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "clamp(12px, 2.5vw, 13px)", marginTop: 4 }}>
              {time ? time.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" }) : "\u00A0"}
            </p>
          </div>

          {/* User panel */}
          <div className="header-right" style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(18px, 3.5vw, 28px)", fontWeight: 700, letterSpacing: -1 }}>
              {time ? time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "–"}
            </div>
            <div className="user-panel">
              <UserButton
                afterSignOutUrl="/"
                appearance={{
                  elements: {
                    avatarBox: "ring-2 ring-white/20",
                  },
                  variables: {
                    colorPrimary: "#a78bfa",
                    colorText: "#ffffff",
                    colorTextSecondary: "rgba(255,255,255,0.8)",
                    colorBackground: "#0f0f1a",
                    colorDanger: "#f87171",
                  },
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "clamp(11px, 2vw, 12px)", fontWeight: 600, lineHeight: 1.2 }}>
                  {[user.firstName, user.lastName].filter(Boolean).join(" ") || user.email.split("@")[0]}
                </div>
                <div className="user-email" style={{ fontSize: 10, color: "rgba(255,255,255,0.35)" }}>
                  {user.email}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div style={{ position: "relative", marginBottom: 20, minWidth: 0 }}>
          <span style={{ position: "absolute", left: 15, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.25)", fontSize: 16 }}>⌕</span>
          <input
            ref={searchInputRef}
            className="search-box"
            placeholder="Search apps..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Category pills */}
        {!search && (
          <div style={{ display: "flex", gap: 7, marginBottom: 28, overflowX: "auto", paddingBottom: 4, WebkitOverflowScrolling: "touch", minWidth: 0 }}>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`cat-btn ${activeCategory === cat ? "active" : ""}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Favourites row */}
        {!search && (
          <div className="section-fade" style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 10, letterSpacing: 2.5, color: "rgba(250,204,21,0.9)", textTransform: "uppercase", fontWeight: 600, marginBottom: 12 }}>
              ⭐ Favourites
            </div>
            {favouriteApps.length === 0 ? (
              <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 12 }}>
                No favourites yet — hover any app and click ★
              </p>
            ) : (
              <div className="grid">
                {favouriteApps.map((app) => (
                  <div
                    key={app.name}
                    className={`app-card app-card-fav${clicked === app.name ? " clicked" : ""}`}
                    onClick={() => handleClick(app)}
                    onMouseEnter={() => setHovered(app.name)}
                    onMouseLeave={() => setHovered(null)}
                    title={`Open ${app.name}`}
                  >
                    <button
                      type="button"
                      className={`star-btn favourited`}
                      onClick={(e) => toggleFavourite(app.name, e)}
                      title="Remove from favourites"
                      aria-label="Remove from favourites"
                    >
                      ★
                    </button>
                    <div className="glow-layer" style={{ background: `radial-gradient(circle at 50% 30%, rgba(250,204,21,0.25), transparent 65%)` }} />
                    <div className="launch-dot" />
                    <div className="icon-wrap" style={{ background: `${app.color}18`, color: app.color, border: `1px solid ${app.color}35` }}>
                      {app.icon}
                    </div>
                    <div className="app-name">{app.name}</div>
                    <div className="app-desc">{app.desc}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Recently Opened row */}
        {!search && recentApps.length > 0 && (
          <div className="section-fade" style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 10, letterSpacing: 2.5, color: "rgba(255,255,255,0.2)", textTransform: "uppercase", fontWeight: 600, marginBottom: 12 }}>
              🕐 Recently Opened
            </div>
            <div className="grid">
              {recentApps.map((appName) => {
                const app = getAppByName(appName);
                if (!app) return null;
                return (
                  <div
                    key={app.name}
                    className={`app-card${clicked === app.name ? " clicked" : ""}`}
                    onClick={() => handleClick(app)}
                    onMouseEnter={() => setHovered(app.name)}
                    onMouseLeave={() => setHovered(null)}
                    title={`Open ${app.name}`}
                  >
                    <button
                      type="button"
                      className={`star-btn ${favourites.has(app.name) ? "favourited" : ""}`}
                      onClick={(e) => toggleFavourite(app.name, e)}
                      title={favourites.has(app.name) ? "Remove from favourites" : "Add to favourites"}
                      aria-label={favourites.has(app.name) ? "Remove from favourites" : "Add to favourites"}
                    >
                      ★
                    </button>
                    <span className="recent-badge">🕐</span>
                    <div className="glow-layer" style={{ background: `radial-gradient(circle at 50% 30%, ${app.color}25, transparent 65%)` }} />
                    <div className="launch-dot" />
                    <div className="icon-wrap" style={{ background: `${app.color}18`, color: app.color, border: `1px solid ${app.color}35` }}>
                      {app.icon}
                    </div>
                    <div className="app-name">{app.name}</div>
                    <div className="app-desc">{app.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* App grid sections */}
        {filtered.map((section, si) => (
          <div
            key={section.category}
            className="section-fade"
            style={{ marginBottom: 28, animationDelay: `${si * 0.05}s` }}
          >
            <div style={{ fontSize: 10, letterSpacing: 2.5, color: "rgba(255,255,255,0.2)", textTransform: "uppercase", fontWeight: 600, marginBottom: 12 }}>
              {section.category}
            </div>
            <div className="grid">
              {section.items.map((app) => (
                <div
                  key={app.name}
                  className={`app-card${clicked === app.name ? " clicked" : ""}`}
                  onClick={() => handleClick(app)}
                  onMouseEnter={() => setHovered(app.name)}
                  onMouseLeave={() => setHovered(null)}
                  title={`Open ${app.name}`}
                >
                  <button
                    type="button"
                    className={`star-btn ${favourites.has(app.name) ? "favourited" : ""}`}
                    onClick={(e) => toggleFavourite(app.name, e)}
                    title={favourites.has(app.name) ? "Remove from favourites" : "Add to favourites"}
                    aria-label={favourites.has(app.name) ? "Remove from favourites" : "Add to favourites"}
                  >
                    ★
                  </button>
                  <div className="glow-layer" style={{ background: `radial-gradient(circle at 50% 30%, ${app.color}25, transparent 65%)` }} />
                  <div className="launch-dot" />
                  <div className="icon-wrap" style={{ background: `${app.color}18`, color: app.color, border: `1px solid ${app.color}35` }}>
                    {app.icon}
                  </div>
                  <div className="app-name">{app.name}</div>
                  <div className="app-desc">{app.desc}</div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Footer */}
        <div style={{ textAlign: "center", marginTop: 24, color: "rgba(255,255,255,0.1)", fontSize: 11, letterSpacing: 1 }}>
          {allApps.length} APPS · CLICK TO OPEN · MEMBER SINCE {mounted ? new Date(user.createdAt).toLocaleDateString([], { month: "long", year: "numeric" }) : "..."}
        </div>
      </div>

      {/* Toast */}
      <div className={`toast-float ${toast.show ? "show" : ""}`} role="status" aria-live="polite">
        {toast.message}
      </div>

      {/* Keyboard shortcuts bar */}
      {shortcutsBarVisible && (
        <div className="shortcuts-bar">
          {Object.entries(KEYBOARD_SHORTCUTS).map(([key, { name }]) => (
            <span key={key} className="shortcut-pill">
              [{key}] {name}
            </span>
          ))}
        </div>
      )}
      <button
        type="button"
        className="shortcut-toggle"
        onClick={() => setShortcutsBarVisible((v) => !v)}
        title={shortcutsBarVisible ? "Hide keyboard shortcuts" : "Show keyboard shortcuts"}
        aria-label={shortcutsBarVisible ? "Hide keyboard shortcuts" : "Show keyboard shortcuts"}
      >
        ⌨
      </button>
    </div>
  );
}
