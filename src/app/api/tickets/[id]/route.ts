import { NextResponse } from "next/server";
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

  const ticket = await prisma.ticketSolution.update({
    where: { id },
    data: parsed.data
  });

  return NextResponse.json({ ticket });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  await prisma.ticketSolution.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
