import { NextResponse } from "next/server";
import { clampFunnelStage } from "@/lib/funnel";
import { prisma } from "@/lib/prisma";
import { ticketSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchQueryId = searchParams.get("searchId") ?? undefined;
  const tickets = await prisma.ticketSolution.findMany({
    where: { searchQueryId },
    orderBy: { price: "asc" }
  });

  return NextResponse.json({ tickets });
}

export async function POST(request: Request) {
  const parsed = ticketSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const funnelStage = clampFunnelStage(parsed.data.funnelStage ?? parsed.data.manualRelevance);
  const ticket = await prisma.ticketSolution.create({
    data: {
      ...parsed.data,
      funnelStage,
      manualRelevance: funnelStage,
      smartScore: null
    }
  });
  return NextResponse.json({ ticket }, { status: 201 });
}
