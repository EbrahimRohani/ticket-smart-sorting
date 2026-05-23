import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchQueryId = searchParams.get("searchId") ?? undefined;
  const runs = await prisma.rankingRun.findMany({
    where: { searchQueryId },
    orderBy: { createdAt: "desc" },
    take: 20
  });

  return NextResponse.json({ runs });
}
