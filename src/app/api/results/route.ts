import { NextResponse } from "next/server";
import { evaluateOrders, sortByPrice, sortBySmartScore } from "@/lib/ranking";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sort = searchParams.get("sort") === "smart" ? "smart" : "price";
  const requestedSearchId = searchParams.get("searchId") ?? undefined;
  const search =
    (requestedSearchId
      ? await prisma.searchQuery.findUnique({ where: { id: requestedSearchId } })
      : null) ??
    (await prisma.searchQuery.findFirst({
      orderBy: { createdAt: "asc" }
    }));

  if (!search) {
    return NextResponse.json({ error: "No search queries found." }, { status: 404 });
  }

  const tickets = await prisma.ticketSolution.findMany({
    where: { searchQueryId: search.id },
    orderBy: { price: "asc" }
  });
  const orderedTickets = sort === "smart" ? sortBySmartScore(tickets) : sortByPrice(tickets);
  const latestRun = await prisma.rankingRun.findFirst({
    where: { searchQueryId: search.id },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json({
    search,
    tickets: orderedTickets,
    sort,
    metrics: evaluateOrders(tickets),
    latestRun
  });
}
