import { prisma } from "./prisma";
import {
  evaluateOrders,
  fallbackScores,
  featureVector,
  sortBySmartScore,
  type RankableTicket
} from "./ranking";

type RankingResponse = {
  model_type: string;
  scores: Record<string, number>;
  metrics?: {
    ndcg_at_5_price: number;
    ndcg_at_5_smart: number;
    ndcg_at_10_price: number;
    ndcg_at_10_smart: number;
  };
  feature_config?: string;
};

export type RankingRunContext = {
  interactionId?: string;
  phase?: "before" | "after";
  sessionStage?: number;
  sessionTicketId?: string;
};

export async function runRankingForSearch(
  searchQueryId: string,
  context: RankingRunContext = {}
) {
  const tickets = await prisma.ticketSolution.findMany({
    where: { searchQueryId },
    orderBy: { price: "asc" }
  });

  if (tickets.length === 0) {
    throw new Error("No tickets found for this search query.");
  }

  const serviceResult = await callRankingService(searchQueryId, tickets);
  const scores = serviceResult?.scores ?? Object.fromEntries(fallbackScores(tickets));
  const modelType = serviceResult?.model_type ?? "typescript-heuristic";

  await prisma.$transaction(
    Object.entries(scores).map(([id, smartScore]) =>
      prisma.ticketSolution.update({
        where: { id },
        data: { smartScore }
      })
    )
  );

  const updatedTickets = tickets.map((ticket) => ({
    ...ticket,
    smartScore: scores[ticket.id] ?? ticket.smartScore
  }));
  const metrics = evaluateOrders(updatedTickets);
  const smartOrder = sortBySmartScore(updatedTickets).map((ticket) => ticket.id);

  const run = await prisma.rankingRun.create({
    data: {
      searchQueryId,
      modelType,
      featureConfig: JSON.stringify({
        source: serviceResult?.feature_config ? "ranking service" : "typescript fallback",
        serviceFeatureConfig: serviceResult?.feature_config ?? null,
        features: [
          "manualRelevance",
          "price",
          "durationMinutes",
          "stops",
          "baggageKg",
          "seatCount",
          "departureTime"
        ],
        smartOrder,
        interactionId: context.interactionId ?? null,
        phase: context.phase ?? null,
        sessionStage: context.sessionStage ?? null,
        sessionTicketId: context.sessionTicketId ?? null
      }),
      ...metrics
    }
  });

  return { run, scores, metrics };
}

async function callRankingService(searchQueryId: string, tickets: RankableTicket[]) {
  const baseUrl = process.env.RANKING_SERVICE_URL;
  if (!baseUrl) {
    return null;
  }

  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/rank/train`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        search_query_id: searchQueryId,
        tickets: tickets.map((ticket) => ({
          id: ticket.id,
          relevance: ticket.manualRelevance,
          features: featureVector(ticket, tickets)
        }))
      }),
      cache: "no-store"
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as RankingResponse;
  } catch {
    return null;
  }
}
