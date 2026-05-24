---
name: snapptrip-smart-sorting
description: Use when continuing, reviewing, implementing, or planning the Snapptrip ticket Smart Sorting prototype for international one-way flight results, including the Next.js UI, SQLite/Prisma ticket data, admin relevance labels, FastAPI LightGBM/XGBoost ranking service, and NDCG evaluation.
---

# Snapptrip Smart Sorting

## Quick Start

Use this skill when working on the Smart Sorting prototype repo:

- Repository: `https://github.com/EbrahimRohani/ticket-smart-sorting`
- Local app root may vary; in the original machine it was `D:\Codex\smart-sorting`.
- Product goal: improve international flight result ordering beyond lowest price, with NDCG as the north-star metric.
- Initial scope: Snapptrip ticket verticals, international flights, one-way searches.

Before implementing, read `references/project-context.md` for the current architecture, planning decisions, run commands, and caveats.

## Working Rules

- Keep the UI RTL Persian-first with `lang="fa"` and `dir="rtl"`.
- Preserve Snapptrip’s operational search-results feel: white surfaces, thin borders, compact density, 8px radii, primary red `#ed071a`, secondary blue `#575eff`, and IranSans typography.
- Use the desktop search-results screenshot/reference as the first fidelity target: header, centered search pill, date price chips, price alert, sort row, right filter rail, and compact flight cards.
- Keep Smart Sorting visibly comparable with lowest-price sorting. The main page should expose both orders and NDCG metrics.
- Manual relevance labels are the initial ground truth. Do not replace them with heuristic labels unless the user explicitly asks.
- Ranking code should continue to work without the Python service by using the TypeScript fallback scorer.

## Validation

After changes, run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

For ranking work, also smoke-test:

```bash
npm run rank:service
```

Then trigger `/api/ranking/run` or click `اجرای رتبه‌بندی` in `/admin`.
