import { NextResponse } from "next/server";
import { z } from "zod";
import { runRankingForSearch } from "@/lib/ranking-service";

const schema = z.object({
  interactionId: z.string().min(1).optional(),
  phase: z.enum(["before", "after"]).optional(),
  searchQueryId: z.string().min(1),
  sessionStage: z.number().int().min(0).max(7).optional(),
  sessionTicketId: z.string().min(1).optional()
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { searchQueryId, ...context } = parsed.data;
  const result = await runRankingForSearch(searchQueryId, context);
  return NextResponse.json(result);
}
