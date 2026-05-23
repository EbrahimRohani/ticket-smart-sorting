import { NextResponse } from "next/server";
import { z } from "zod";
import { runRankingForSearch } from "@/lib/ranking-service";

const schema = z.object({
  searchQueryId: z.string().min(1)
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const result = await runRankingForSearch(parsed.data.searchQueryId);
  return NextResponse.json(result);
}
