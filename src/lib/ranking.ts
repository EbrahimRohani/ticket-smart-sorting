import type { TicketSolution } from "@prisma/client";
import { ndcg, roundMetric } from "./metrics";

export type RankableTicket = Pick<
  TicketSolution,
  | "id"
  | "price"
  | "durationMinutes"
  | "stops"
  | "baggageKg"
  | "seatCount"
  | "departureTime"
  | "manualRelevance"
  | "smartScore"
>;

export function sortByPrice<T extends RankableTicket>(tickets: T[]) {
  return [...tickets].sort((a, b) => a.price - b.price || a.durationMinutes - b.durationMinutes);
}

export function sortBySmartScore<T extends RankableTicket>(tickets: T[]) {
  return [...tickets].sort((a, b) => {
    const relevanceDiff = b.manualRelevance - a.manualRelevance;
    const scoreDiff = (b.smartScore ?? fallbackScore(b, tickets)) - (a.smartScore ?? fallbackScore(a, tickets));
    return relevanceDiff || scoreDiff || a.price - b.price;
  });
}

export function evaluateOrders(tickets: RankableTicket[]) {
  const byPrice = sortByPrice(tickets).map((ticket) => ticket.manualRelevance);
  const bySmart = sortBySmartScore(tickets).map((ticket) => ticket.manualRelevance);

  return {
    ndcgAt5Price: roundMetric(ndcg(byPrice, 5)),
    ndcgAt5Smart: roundMetric(ndcg(bySmart, 5)),
    ndcgAt10Price: roundMetric(ndcg(byPrice, 10)),
    ndcgAt10Smart: roundMetric(ndcg(bySmart, 10))
  };
}

export function evaluateTicketOrder(tickets: RankableTicket[], orderedTicketIds: string[], k = 10) {
  const ticketById = new Map(tickets.map((ticket) => [ticket.id, ticket]));
  const orderedTickets = orderedTicketIds.flatMap((id) => {
    const ticket = ticketById.get(id);
    return ticket ? [ticket] : [];
  });
  const orderedTicketSet = new Set(orderedTickets.map((ticket) => ticket.id));
  const missingTickets = tickets.filter((ticket) => !orderedTicketSet.has(ticket.id));
  const labels = [...orderedTickets, ...sortBySmartScore(missingTickets)].map(
    (ticket) => ticket.manualRelevance
  );

  return roundMetric(ndcg(labels, k));
}

export function evaluateSessionOrder(orderedTicketIds: string[], sessionTicketId: string, k = 10) {
  const labels = orderedTicketIds.map((id) => (id === sessionTicketId ? 1 : 0));
  return roundMetric(ndcg(labels, k));
}

export function fallbackScores<T extends RankableTicket>(tickets: T[]) {
  return new Map(tickets.map((ticket) => [ticket.id, fallbackScore(ticket, tickets)]));
}

export function fallbackScore<T extends RankableTicket>(ticket: T, cohort: T[]) {
  const relevanceScore = clampedRelevance(ticket.manualRelevance);
  const qualityScore = qualityHeuristicScore(ticket, cohort);

  return (relevanceScore + qualityScore * 0.01) / 7.01;
}

function qualityHeuristicScore<T extends RankableTicket>(ticket: T, cohort: T[]) {
  const prices = cohort.map((item) => item.price);
  const durations = cohort.map((item) => item.durationMinutes);
  const baggage = cohort.map((item) => item.baggageKg);
  const priceScore = inverseNormalized(ticket.price, prices);
  const durationScore = inverseNormalized(ticket.durationMinutes, durations);
  const stopScore = ticket.stops === 0 ? 1 : ticket.stops === 1 ? 0.62 : 0.22;
  const baggageScore = normalized(ticket.baggageKg, baggage);
  const seatScore = Math.min(ticket.seatCount / 9, 1);
  const timeScore = departureTimeComfort(ticket.departureTime);

  return (
    priceScore * 0.42 +
    stopScore * 0.2 +
    durationScore * 0.16 +
    baggageScore * 0.1 +
    seatScore * 0.06 +
    timeScore * 0.06
  );
}

export function featureVector<T extends RankableTicket>(ticket: T, cohort: T[]) {
  return {
    manual_relevance_score: clampedRelevance(ticket.manualRelevance) / 7,
    price: ticket.price,
    inverse_price_score: inverseNormalized(ticket.price, cohort.map((item) => item.price)),
    duration_minutes: ticket.durationMinutes,
    inverse_duration_score: inverseNormalized(
      ticket.durationMinutes,
      cohort.map((item) => item.durationMinutes)
    ),
    stops: ticket.stops,
    baggage_kg: ticket.baggageKg,
    seat_count: ticket.seatCount,
    departure_minute: parseClock(ticket.departureTime),
    departure_comfort_score: departureTimeComfort(ticket.departureTime)
  };
}

function normalized(value: number, values: number[]) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (max === min) {
    return 1;
  }
  return (value - min) / (max - min);
}

function inverseNormalized(value: number, values: number[]) {
  return 1 - normalized(value, values);
}

function clampedRelevance(value: number) {
  return Math.min(Math.max(value, 0), 7);
}

function parseClock(clock: string) {
  const [hours = "0", minutes = "0"] = clock.split(":");
  return Number(hours) * 60 + Number(minutes);
}

function departureTimeComfort(clock: string) {
  const minutes = parseClock(clock);
  const hour = minutes / 60;
  if (hour >= 8 && hour <= 18) {
    return 1;
  }
  if (hour >= 6 && hour < 8) {
    return 0.72;
  }
  if (hour > 18 && hour <= 22) {
    return 0.68;
  }
  return 0.35;
}
