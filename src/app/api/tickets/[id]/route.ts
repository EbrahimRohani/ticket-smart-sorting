import { NextResponse } from "next/server";
import { clampFunnelStage } from "@/lib/funnel";
import { prisma } from "@/lib/prisma";
import { ticketSchema } from "@/lib/validation";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const patchSchema = ticketSchema.partial().omit({ searchQueryId: true });

export async function PUT(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const parsed = patchSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = { ...parsed.data };
  if ("funnelStage" in data || "manualRelevance" in data) {
    const funnelStage = clampFunnelStage(data.funnelStage ?? data.manualRelevance);
    data.funnelStage = funnelStage;
    data.manualRelevance = funnelStage;
    data.smartScore = null;
  }

  const ticket = await prisma.ticketSolution.update({
    where: { id },
    data
  });

  return NextResponse.json({ ticket });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  await prisma.ticketSolution.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
