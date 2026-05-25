import assert from "node:assert/strict";
import test from "node:test";
import { clampFunnelStage, deriveFunnelSelection, deriveFunnelStage } from "../src/lib/funnel";
import { dcg, ndcg } from "../src/lib/metrics";
import {
  evaluateOrders,
  evaluateSessionOrder,
  evaluateTicketOrder,
  sortByPrice,
  sortBySmartScore,
  type RankableTicket
} from "../src/lib/ranking";
import {
  buildSessionNdcgMetrics,
  findLatestCompletedSessionPair
} from "../src/lib/session-metrics";

test("dcg gives higher weight to relevant items near the top", () => {
  assert.ok(dcg([4, 0, 0], 3) > dcg([0, 0, 4], 3));
});

test("ndcg is perfect when labels are already ideally ordered", () => {
  assert.equal(ndcg([7, 6, 3, 1], 4), 1);
});

test("funnel selection is cumulative", () => {
  assert.deepEqual(deriveFunnelSelection(5), [true, true, true, true, true, false, false]);
});

test("unchecking a lower funnel stage reduces progress to the previous step", () => {
  const checked = deriveFunnelSelection(6);
  checked[2] = false;

  assert.equal(deriveFunnelStage(checked), 2);
});

test("funnel stage is clamped to the supported range", () => {
  assert.equal(clampFunnelStage(-2), 0);
  assert.equal(clampFunnelStage(10), 7);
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
      manualRelevance: 7,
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
      manualRelevance: 5,
      smartScore: 0.7
    }
  ];

  assert.equal(sortByPrice(tickets)[0].id, "cheap-bad");
  assert.equal(sortBySmartScore(tickets)[0].id, "mid-best");
  const metrics = evaluateOrders(tickets);
  assert.ok(metrics.ndcgAt5Smart > metrics.ndcgAt5Price);
});

test("smart sorting prioritizes deeper funnel progress", () => {
  const tickets: RankableTicket[] = [
    {
      id: "cheap-stage-one",
      price: 100,
      durationMinutes: 180,
      stops: 0,
      baggageKg: 30,
      seatCount: 9,
      departureTime: "10:00",
      manualRelevance: 1,
      smartScore: 0.99
    },
    {
      id: "stage-seven",
      price: 300,
      durationMinutes: 220,
      stops: 0,
      baggageKg: 20,
      seatCount: 4,
      departureTime: "05:30",
      manualRelevance: 7,
      smartScore: 0.2
    }
  ];

  assert.equal(sortBySmartScore(tickets)[0].id, "stage-seven");
});

test("a stored smart order can be evaluated against updated labels", () => {
  const tickets: RankableTicket[] = [
    {
      id: "old-top",
      price: 100,
      durationMinutes: 180,
      stops: 0,
      baggageKg: 30,
      seatCount: 9,
      departureTime: "10:00",
      manualRelevance: 1,
      smartScore: 0.9
    },
    {
      id: "new-top",
      price: 300,
      durationMinutes: 220,
      stops: 0,
      baggageKg: 20,
      seatCount: 4,
      departureTime: "05:30",
      manualRelevance: 7,
      smartScore: 0.2
    }
  ];

  assert.ok(evaluateTicketOrder(tickets, ["old-top", "new-top"], 2) < 1);
  assert.equal(evaluateTicketOrder(tickets, ["new-top", "old-top"], 2), 1);
});

test("session ndcg treats only the selected ticket as relevant", () => {
  assert.equal(evaluateSessionOrder(["selected", "other"], "selected", 2), 1);
  assert.ok(evaluateSessionOrder(["other", "selected"], "selected", 2) < 1);
  assert.equal(evaluateSessionOrder(["other", "another"], "selected", 2), 0);
});

test("session metrics compare cheapest, before, and after orders for one interaction", () => {
  const tickets: RankableTicket[] = [
    {
      id: "cheap",
      price: 100,
      durationMinutes: 180,
      stops: 0,
      baggageKg: 30,
      seatCount: 9,
      departureTime: "10:00",
      manualRelevance: 0,
      smartScore: 0.9
    },
    {
      id: "selected",
      price: 300,
      durationMinutes: 220,
      stops: 0,
      baggageKg: 20,
      seatCount: 4,
      departureTime: "05:30",
      manualRelevance: 6,
      smartScore: 0.2
    }
  ];
  const pair = {
    afterSmartOrder: ["selected", "cheap"],
    beforeSmartOrder: ["cheap", "selected"],
    interactionId: "interaction-1",
    sessionStage: 6,
    sessionTicketId: "selected"
  };

  assert.deepEqual(buildSessionNdcgMetrics(tickets, pair, 2), {
    ndcgAt10After: 1,
    ndcgAt10Before: evaluateSessionOrder(["cheap", "selected"], "selected", 2),
    ndcgAt10Cheapest: evaluateSessionOrder(["cheap", "selected"], "selected", 2)
  });
});

test("session pair selection uses matching before and after interaction ids", () => {
  const runs = [
    {
      featureConfig: JSON.stringify({
        interactionId: "newer",
        phase: "after",
        sessionStage: 6,
        sessionTicketId: "selected",
        smartOrder: ["selected", "cheap"]
      })
    },
    {
      featureConfig: JSON.stringify({
        interactionId: "unrelated",
        phase: "before",
        sessionStage: 6,
        sessionTicketId: "selected",
        smartOrder: ["cheap", "selected"]
      })
    },
    {
      featureConfig: JSON.stringify({
        interactionId: "newer",
        phase: "before",
        sessionStage: 6,
        sessionTicketId: "selected",
        smartOrder: ["cheap", "selected"]
      })
    }
  ];

  assert.deepEqual(findLatestCompletedSessionPair(runs), {
    afterSmartOrder: ["selected", "cheap"],
    beforeSmartOrder: ["cheap", "selected"],
    interactionId: "newer",
    sessionStage: 6,
    sessionTicketId: "selected"
  });
});
