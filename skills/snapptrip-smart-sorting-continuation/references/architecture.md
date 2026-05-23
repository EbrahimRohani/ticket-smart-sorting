# Architecture Reference

## Repository

Canonical repo:

```text
https://github.com/EbrahimRohani/ticket-smart-sorting
```

Initial implementation commit:

```text
042754f Initial smart sorting prototype
```

Main stack:

- Next.js App Router + TypeScript.
- Plain CSS with Snapptrip-like tokens in `src/app/globals.css`.
- Prisma + SQLite.
- FastAPI Python ranking service.
- LightGBM, XGBoost, scikit-learn, numpy.

## Main Paths

- `src/app/page.tsx`: server-rendered results page.
- `src/app/admin/page.tsx`: internal CRUD/admin UI.
- `src/app/admin/actions.ts`: server actions for route/ticket CRUD and ranking runs.
- `src/components/*`: Snapptrip-like UI pieces.
- `src/lib/ranking.ts`: TypeScript fallback scoring, sorting, and feature extraction.
- `src/lib/metrics.ts`: DCG/NDCG implementation.
- `src/lib/ranking-service.ts`: bridge from Next API to Python service, with fallback.
- `src/lib/validation.ts`: API validation schemas.
- `prisma/schema.prisma`: `SearchQuery`, `TicketSolution`, `RankingRun`.
- `prisma/seed.ts`: seeded THR to IST data.
- `ranking_service/main.py`: FastAPI ranker.
- `tests/metrics.test.ts`: NDCG and smart-sort tests.

## Database Model

Core models:

- `SearchQuery`: one-way flight search metadata, origin/destination, date, passenger counts, cabin.
- `TicketSolution`: airline, route airports, departure/arrival times, duration, stops, baggage, fare type, seat count, price, manual relevance, smart score.
- `RankingRun`: model type, feature config, NDCG@5/@10 for price and smart order.

## API Surface

- `GET/POST /api/searches`
- `GET/POST /api/tickets`
- `PUT/DELETE /api/tickets/[id]`
- `GET /api/results?searchId=&sort=price|smart`
- `POST /api/ranking/run`
- `GET /api/ranking/runs?searchId=`

## Ranking Behavior

The TypeScript layer can rank without Python using a heuristic:

- lower price
- fewer stops
- shorter duration
- more baggage
- more seats
- comfortable departure time

The Python service exposes:

- `GET /health`
- `POST /rank/train`

The default local port is `8001`; `.env.example` uses:

```text
RANKING_SERVICE_URL="http://127.0.0.1:8001"
```

Important nuance: with very small single-query datasets, LightGBM can produce flat scores. The Python service calibrates flat model output back to the heuristic and reports a model type such as `lightgbm-lambdarank-heuristic-calibrated`.

## Known Verification Snapshot

At the end of initial implementation, checks passed:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Live ranking smoke test showed:

```text
NDCG@5:  0.513 -> 0.794
NDCG@10: 0.634 -> 0.911
```

The app ran at:

- `http://127.0.0.1:3000`
- `http://127.0.0.1:3000/admin`
- `http://127.0.0.1:8001/health`
