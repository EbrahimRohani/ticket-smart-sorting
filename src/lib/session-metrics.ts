import { evaluateSessionOrder, sortByPrice, type RankableTicket } from "./ranking";

type RankingRunLike = {
  featureConfig: string;
};

type RankingRunPhase = "before" | "after";

type RankingRunSession = {
  interactionId: string;
  phase: RankingRunPhase;
  sessionStage: number;
  sessionTicketId: string;
  smartOrder: string[];
};

export type SessionComparisonPair = {
  afterSmartOrder: string[];
  beforeSmartOrder: string[];
  interactionId: string;
  sessionStage: number;
  sessionTicketId: string;
};

export function buildSessionNdcgMetrics<T extends RankableTicket>(
  tickets: T[],
  pair: SessionComparisonPair,
  k = 10
) {
  const cheapestOrder = sortByPrice(tickets).map((ticket) => ticket.id);

  return {
    ndcgAt10Cheapest: evaluateSessionOrder(cheapestOrder, pair.sessionTicketId, k),
    ndcgAt10Before: evaluateSessionOrder(pair.beforeSmartOrder, pair.sessionTicketId, k),
    ndcgAt10After: evaluateSessionOrder(pair.afterSmartOrder, pair.sessionTicketId, k)
  };
}

export function findLatestCompletedSessionPair(
  runs: RankingRunLike[]
): SessionComparisonPair | null {
  const sessions = runs
    .map((run) => parseRankingRunSession(run.featureConfig))
    .filter((session): session is RankingRunSession => session !== null);

  for (const afterSession of sessions) {
    if (afterSession.phase !== "after") {
      continue;
    }

    const beforeSession = sessions.find(
      (session) =>
        session.phase === "before" &&
        session.interactionId === afterSession.interactionId &&
        session.sessionTicketId === afterSession.sessionTicketId
    );

    if (beforeSession) {
      return {
        afterSmartOrder: afterSession.smartOrder,
        beforeSmartOrder: beforeSession.smartOrder,
        interactionId: afterSession.interactionId,
        sessionStage: afterSession.sessionStage,
        sessionTicketId: afterSession.sessionTicketId
      };
    }
  }

  return null;
}

function parseRankingRunSession(featureConfig?: string) {
  if (!featureConfig) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(featureConfig);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    const metadata = parsed as Record<string, unknown>;
    const phase = metadata.phase;
    const interactionId = metadata.interactionId;
    const sessionStage = metadata.sessionStage;
    const sessionTicketId = metadata.sessionTicketId;
    const smartOrder = metadata.smartOrder;

    if (
      (phase === "before" || phase === "after") &&
      typeof interactionId === "string" &&
      typeof sessionStage === "number" &&
      typeof sessionTicketId === "string" &&
      Array.isArray(smartOrder) &&
      smartOrder.every((id) => typeof id === "string")
    ) {
      return { interactionId, phase, sessionStage, sessionTicketId, smartOrder };
    }
  } catch {
    return null;
  }

  return null;
}
