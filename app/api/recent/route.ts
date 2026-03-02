// app/api/recent/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const recent = await prisma.recentApp.findMany({
    where: { clerkId: userId },
    orderBy: { openedAt: "desc" },
    take: 20,
  });
  const seen = new Set<string>();
  const distinct: string[] = [];
  for (const r of recent) {
    if (!seen.has(r.appName)) {
      seen.add(r.appName);
      distinct.push(r.appName);
    }
  }
  return NextResponse.json(distinct.slice(0, 5));
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const appName = typeof body.appName === "string" ? body.appName.trim() : null;
  if (!appName) {
    return NextResponse.json(
      { error: "appName is required" },
      { status: 400 }
    );
  }
  await prisma.recentApp.create({
    data: { clerkId: userId, appName },
  });
  return NextResponse.json({ ok: true });
}
