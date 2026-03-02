// app/dashboard/page.tsx
import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import LauncherClient from "@/components/LauncherClient";

export default async function DashboardPage() {
  let clerkUser;
  try {
    clerkUser = await currentUser();
  } catch (e) {
    console.error("[Dashboard] Clerk currentUser error:", e);
    throw e;
  }
  if (!clerkUser) return null;

  const clerkId = clerkUser.id;

  try {
    // Sync user to DB on dashboard visit
    const dbUser = await prisma.user.upsert({
    where: { clerkId },
    update: {
      firstName: clerkUser.firstName,
      lastName: clerkUser.lastName,
      imageUrl: clerkUser.imageUrl,
      email: clerkUser.emailAddresses[0]?.emailAddress ?? "",
    },
    create: {
      clerkId,
      email: clerkUser.emailAddresses[0]?.emailAddress ?? "",
      firstName: clerkUser.firstName,
      lastName: clerkUser.lastName,
      imageUrl: clerkUser.imageUrl,
    },
  });

  const [favouriteRows, recentRows] = await Promise.all([
    prisma.favourite.findMany({
      where: { clerkId },
      orderBy: { createdAt: "asc" },
      select: { appName: true },
    }),
    prisma.recentApp.findMany({
      where: { clerkId },
      orderBy: { openedAt: "desc" },
      take: 20,
      select: { appName: true },
    }),
  ]);

  const seen = new Set<string>();
  const recentApps: string[] = [];
  for (const r of recentRows) {
    if (!seen.has(r.appName)) {
      seen.add(r.appName);
      recentApps.push(r.appName);
    }
  }
  const initialRecentApps = recentApps.slice(0, 5);

    return (
      <LauncherClient
        user={dbUser}
        initialFavourites={favouriteRows.map((f) => f.appName)}
        initialRecentApps={initialRecentApps}
      />
    );
  } catch (e) {
    console.error("[Dashboard] DB error:", e);
    throw e;
  }
}
