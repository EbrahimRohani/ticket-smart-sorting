import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const searchSchema = z.object({
  originCode: z.string().min(2),
  originCityFa: z.string().min(2),
  originAirportCode: z.string().min(2),
  destinationCode: z.string().min(2),
  destinationCityFa: z.string().min(2),
  destinationAirportCode: z.string().min(2),
  departureDate: z.coerce.date(),
  adultCount: z.coerce.number().int().min(1).default(1),
  childCount: z.coerce.number().int().min(0).default(0),
  infantCount: z.coerce.number().int().min(0).default(0),
  cabinType: z.string().default("ECONOMY")
});

export async function GET() {
  const searches = await prisma.searchQuery.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { tickets: true } } }
  });

  return NextResponse.json({ searches });
}

export async function POST(request: Request) {
  const parsed = searchSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const search = await prisma.searchQuery.create({ data: parsed.data });
  return NextResponse.json({ search }, { status: 201 });
}
