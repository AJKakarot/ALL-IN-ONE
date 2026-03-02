# ALL-IN-ONE

**One launcher for all your favourite apps.** Sign in once, get a personalized dashboard with favourites, recently opened apps, and keyboard shortcuts — YouTube, Swiggy, Gmail, Amazon, WhatsApp, and more, one tap or key away.

---

## ✨ Features

| Feature | Description |
|--------|-------------|
| **🔐 Auth** | Sign up / Sign in with [Clerk](https://clerk.com); session and user sync to DB |
| **⭐ Favourites** | Star any app; favourites row at top with gold styling, persisted in Neon |
| **🕐 Recently Opened** | Last 5 opened apps in a “Recently Opened” row with clock badge |
| **⌨ Keyboard Shortcuts** | `Y` YouTube, `G` Gmail, `S` Swiggy, `A` Amazon, etc. — toast + open in new tab |
| **📱 Responsive** | Works on phone, tablet, and desktop; safe areas and touch-friendly targets |

---

## 🏗 Architecture & Flow

### High-level flow

```mermaid
flowchart LR
    subgraph Client
        A[Browser] --> B[Next.js App]
        B --> C[Clerk Auth]
        B --> D[Launcher UI]
    end
    subgraph Server
        E[API Routes] --> F[Prisma]
        G[Dashboard Page] --> F
    end
    subgraph Data
        F --> H[(Neon PostgreSQL)]
    end
    C --> E
    G --> D
    D --> E
```

### User journey

```mermaid
flowchart TD
    Start([Visit home]) --> Signed{Signed in?}
    Signed -->|No| Landing[Landing page]
    Landing --> SignUp[Sign Up or Sign In]
    SignUp --> Clerk[Clerk handles auth]
    Clerk --> Redirect[Dashboard]
    Signed -->|Yes| Redirect
    Redirect --> Sync[Sync user to DB]
    Sync --> Load[Load Favourites and Recent from DB]
    Load --> UI[Show Launcher]
    UI --> Click[Click app or shortcut]
    Click --> Record[Record recent in DB]
    Record --> Open[Open app in new tab]
    Open --> UI
    UI --> Star[Star favourite]
    Star --> Toggle[Toggle favourite in DB]
    Toggle --> UI
```

### Data flow (Favourites & Recent)

```mermaid
sequenceDiagram
    participant U as User
    participant D as Dashboard Page
    participant DB as Neon (Prisma)
    participant L as LauncherClient
    participant API as API Routes

    U->>D: Visit /dashboard
    D->>DB: Fetch user, favourites, recent
    DB-->>D: initialFavourites, initialRecentApps
    D->>L: Render with props (no flicker)
    L->>U: Show launcher

    U->>L: Click star on app
    L->>API: POST /api/favourites { appName }
    API->>DB: Upsert or delete Favourite
    API-->>L: { favourited: true/false }
    L->>L: Update local state

    U->>L: Click app or press shortcut
    L->>API: POST /api/recent { appName }
    API->>DB: Insert RecentApp
    L->>U: Open URL in new tab + toast
```

### App structure

```mermaid
flowchart TB
    subgraph Routes
        R1[Landing]
        R2[sign-in]
        R3[sign-up]
        R4[dashboard]
    end
    subgraph API
        A1[favourites API]
        A2[recent API]
    end
    subgraph DB["Neon PostgreSQL"]
        T1[(users)]
        T2[(favourites)]
        T3[(recent_apps)]
    end
    R4 --> Launcher[LauncherClient]
    Launcher --> A1
    Launcher --> A2
    A1 --> T2
    A2 --> T3
    R4 --> T1
    R4 --> T2
    R4 --> T3
```

---

## 📁 Project Structure

```
launcher-app/
├── app/
│   ├── api/
│   │   ├── favourites/route.ts   # GET favourites, POST toggle
│   │   └── recent/route.ts      # GET last 5, POST record open
│   ├── dashboard/
│   │   ├── layout.tsx          # Protected; redirects to sign-in
│   │   └── page.tsx            # Server: fetch user + favourites + recent → LauncherClient
│   ├── sign-in/[[...sign-in]]/
│   ├── sign-up/[[...sign-up]]/
│   ├── globals.css
│   ├── layout.tsx              # ClerkProvider + viewport
│   └── page.tsx                # Landing (redirect if signed in)
├── components/
│   └── LauncherClient.tsx      # Favourites row, Recent row, grid, shortcuts, toast
├── lib/
│   └── prisma.ts
├── prisma/
│   └── schema.prisma           # User, Favourite, RecentApp
├── middleware.ts               # Clerk auth; public routes: /, /sign-in, /sign-up
└── .env.local                  # Clerk keys + DATABASE_URL (do not commit)
```

---

## 🛠 Setup

### 1. Clone and install

```bash
git clone https://github.com/AJKakarot/ALL-IN-ONE.git
cd ALL-IN-ONE
npm install
```

### 2. Environment variables

Create `.env.local`:

```env
# Clerk (https://dashboard.clerk.com)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Neon PostgreSQL (https://console.neon.tech)
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DB?sslmode=require"
```

### 3. Database

```bash
npm run db:push
```

Creates `users`, `favourites`, and `recent_apps` in Neon.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## ⌨ Keyboard Shortcuts

| Key | App |
|-----|-----|
| Y | YouTube |
| N | Netflix |
| S | Swiggy |
| Z | Zomato |
| G | Gmail |
| W | WhatsApp |
| I | Instagram |
| A | Amazon |
| F | Flipkart |
| P | PhonePe |
| T | Twitter/X |
| O | Ola |

Shortcuts are disabled while the search input is focused. A bar at the bottom lists them; use the ⌨ button to show/hide it.

---

## 📦 Tech Stack

- **Next.js 14** (App Router)
- **Clerk** — Authentication
- **Neon** — Serverless PostgreSQL
- **Prisma** — ORM (User, Favourite, RecentApp)
- **Tailwind CSS** — Styling (with existing inline styles in launcher)

---

## 🚢 Deploy on Vercel

### 1. Push your code to GitHub

Your repo is already at `https://github.com/AJKakarot/ALL-IN-ONE`. Ensure the latest code is pushed:

```bash
git add .
git commit -m "Your message"
git push origin main
```

### 2. Import the project on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in (use **Continue with GitHub**).
2. Click **Add New…** → **Project**.
3. **Import** the `AJKakarot/ALL-IN-ONE` repository.
4. Leave **Framework Preset** as **Next.js** and **Root Directory** as `.`.
5. Click **Deploy** (you can add env vars in the next step and redeploy).

### 3. Add environment variables

After the first deploy (or before deploying), open the project on Vercel:

1. Go to **Settings** → **Environment Variables**.
2. Add each variable for **Production** (and **Preview** if you want):

| Name | Value | Notes |
|------|--------|--------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `pk_live_...` or `pk_test_...` | From [Clerk Dashboard](https://dashboard.clerk.com) → API Keys |
| `CLERK_SECRET_KEY` | `sk_live_...` or `sk_test_...` | Same place; keep secret |
| `DATABASE_URL` | `postgresql://...` | From [Neon](https://console.neon.tech) → Connection string |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` | Optional; defaults work |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` | Optional |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | `/dashboard` | Optional |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | `/dashboard` | Optional |

3. Save. Trigger a new deploy: **Deployments** → **⋯** on latest → **Redeploy**.

### 4. Configure Clerk for production

1. In [Clerk Dashboard](https://dashboard.clerk.com) → **Configure** → **Paths** (or **Domains**), add your Vercel URL, e.g. `https://all-in-one-xxx.vercel.app`.
2. Under **Paths** (or **URLs**), set **Sign-in URL** and **Sign-up URL** to `/sign-in` and `/sign-up` if you use them.
3. For production, switch to **Production** instance and use the **live** publishable and secret keys in Vercel env vars.

### 5. Redeploy and test

- **Deployments** → **Redeploy** (or push a new commit to `main`).
- Open the Vercel URL, sign in, and check the dashboard, favourites, and recent apps.

**Useful links**

- [Vercel Docs: Next.js](https://vercel.com/docs/frameworks/nextjs)
- [Clerk: Deploy to Vercel](https://clerk.com/docs/deployments/vercel)
- [Neon: Connection string](https://neon.tech/docs/connect/connection-string)

### Troubleshooting: "Internal error" on Vercel

1. **Environment variables** — In Vercel → Project → **Settings** → **Environment Variables**, ensure **Production** (and Preview if needed) has:
   - `DATABASE_URL` — Neon connection string (with `?sslmode=require`).
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` — from Clerk Dashboard, and that the key type (test vs production) matches how you’re using the app.
2. **Clerk domain** — In Clerk Dashboard → **Configure** → **Domains**, add your Vercel URL (e.g. `https://your-app.vercel.app`). Without this, Clerk can return generic errors.
3. **Redeploy** — After changing env vars, trigger a new deployment (Redeploy from the latest deployment or push a commit).
4. **Logs** — In Vercel → **Deployments** → select a deployment → **Logs** / **Functions** to see the real error (e.g. Prisma connection or Clerk API failure).

---

## 📄 License

MIT.
