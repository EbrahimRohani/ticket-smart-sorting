# Project Context

## Original Planning Decisions

- Build a HiFi prototype before production planning.
- Start with international flight one-way searches.
- Use Snapptrip’s search-results page as the visual source of truth.
- Use `Next.js` full-stack for the app and local APIs.
- Use `SQLite + Prisma` for editable local ticket data.
- Add an internal admin UI for ticket CRUD and relevance labels.
- Add a Python ranking service with LightGBM LambdaRank first, XGBoost Ranker available behind the same service shape.
- Use funnel-stage relevance labels on a `0-7` scale for NDCG experiments.
- Demonstrate the result with a sort toggle: price order vs Smart Sorting.
- Support any one-way route in the schema/admin, seeded initially with THR to IST.

## Current Architecture

- `src/app/page.tsx`: main Snapptrip-style results page.
- `src/app/admin/page.tsx`: internal data-management UI.
- `src/app/admin/actions.ts`: server actions for route/ticket CRUD and ranking runs.
- `src/app/api/results/route.ts`: returns ordered results for `sort=price|smart`.
- `src/app/api/ranking/run/route.ts`: runs ranking and persists scores/metrics.
- `src/lib/funnel.ts`: funnel-stage constants and cumulative selection helpers.
- `src/lib/ranking.ts`: TypeScript fallback scorer, sort helpers, feature extraction.
- `src/lib/metrics.ts`: DCG/NDCG utilities.
- `src/lib/ranking-service.ts`: calls FastAPI when configured, otherwise uses fallback.
- `prisma/schema.prisma`: `SearchQuery`, `TicketSolution`, `RankingRun`.
- `prisma/seed.ts`: seeds THR to IST mock ticket solutions and labels.
- `ranking_service/main.py`: FastAPI service using LightGBM/XGBoost with calibrated heuristic fallback for tiny datasets.

## Run Commands

```bash
npm install
copy .env.example .env
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Optional ranker:

```bash
python -m pip install -r ranking_service/requirements.txt
python ranking_service/main.py
```

The project currently defaults the Python ranker URL to `http://127.0.0.1:8001`.

## Known Implementation Notes

- The app loads IranSans-compatible Snapptrip public font assets via `@font-face` in `src/app/globals.css`.
- `TicketSolution.funnelStage` is the user-facing label source. `manualRelevance` mirrors it for existing ranking compatibility.
- Result cards open a cumulative funnel-stage modal from the `مشاهده پرواز` CTA.
- The TypeScript fallback scorer keeps the prototype useful when the Python service is unavailable.
- LightGBM can output flat scores on very small single-query datasets; the FastAPI service calibrates to the heuristic fallback if model output has no variance.
- The initial seeded demo showed NDCG improvements around `NDCG@5 0.513 -> 0.794` and `NDCG@10 0.634 -> 0.911` when using calibrated ranking.
- The GitHub repo was first pushed on `main` with commit `042754f`.

## Next Useful Work

- Add route/date switching in the visible search controls.
- Improve admin editing ergonomics for large ticket datasets.
- Add CSV import/export for ticket solutions and labels.
- Add multiple search groups so LambdaRank has stronger training signal.
- Add visual regression screenshots for the desktop results page.
- Add feature importance and run comparison views for stakeholder demos.
