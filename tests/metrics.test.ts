import assert from "node:assert/strict";
import test from "node:test";
import { dcg, ndcg } from "../src/lib/metrics";
import { evaluateOrders, sortByPrice, sortBySmartScore, type RankableTicket } from "../src/lib/ranking";

test("dcg gives higher weight to relevant items near the top", () => {
  assert.ok(dcg([4, 0, 0], 3) > dcg([0, 0, 4], 3));
});

test("ndcg is perfect when labels are already ideally ordered", () => {
  assert.equal(ndcg([4, 3, 2, 1], 4), 1);
});

test("smart sorting can beat price sorting on labeled tickets", () => {
  const tickets: RankableTicket[] = [
    {
      id: "cheap-bad",
      price: 100,
      durationMinutes: 720,
      stops: 1,
      baggageKg: 20,
      seatCount: 4,
      departureTime: "02:00",
      manualRelevance: 0,
      smartScore: 0.1
    },
    {
      id: "mid-best",
      price: 140,
      durationMinutes: 180,
      stops: 0,
      baggageKg: 30,
      seatCount: 9,
      departureTime: "10:00",
      manualRelevance: 4,
      smartScore: 0.9
    },
    {
      id: "expensive-ok",
      price: 200,
      durationMinutes: 190,
      stops: 0,
      baggageKg: 25,
      seatCount: 9,
      departureTime: "12:00",
      manualRelevance: 3,
      smartScore: 0.7
    }
  ];

  assert.equal(sortByPrice(tickets)[0].id, "cheap-bad");
  assert.equal(sortBySmartScore(tickets)[0].id, "mid-best");
  const metrics = evaluateOrders(tickets);
  assert.ok(metrics.ndcgAt5Smart > metrics.ndcgAt5Price);
});
