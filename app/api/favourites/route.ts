// app/api/favourites/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const favourites = await prisma.favourite.findMany({
    where: { clerkId: userId },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(
    favourites.map((f) => f.appName)
  );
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
  const existing = await prisma.favourite.findUnique({
    where: {
      clerkId_appName: { clerkId: userId, appName },
    },
  });
  if (existing) {
    await prisma.favourite.delete({
      where: { id: existing.id },
    });
    return NextResponse.json({ favourited: false });
  }
  await prisma.favourite.create({
    data: { clerkId: userId, appName },
  });
  return NextResponse.json({ favourited: true });
}
