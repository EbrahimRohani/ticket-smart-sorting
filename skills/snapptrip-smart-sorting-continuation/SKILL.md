---
name: snapptrip-smart-sorting-continuation
description: Continue, rebuild, or extend the Snapptrip Smart Sorting ticket-ranking prototype. Use when working on the ticket-smart-sorting repo, the Snapptrip international flight results mock, ticket-solution CRUD, SQLite/Prisma data model, FastAPI LightGBM/XGBoost ranker, manual relevance labels, NDCG evaluation, or follow-up planning for productionizing Smart Sorting in Snapptrip ticket verticals.
---

# Snapptrip Smart Sorting Continuation

## Quick Start

Use this skill to resume the Smart Sorting prototype from another system. The canonical repo is:

```text
https://github.com/EbrahimRohani/ticket-smart-sorting
```

If the repo is not present locally, clone it first. Then read `references/project-context.md` before making product or architecture decisions.

## Operating Principles

- Preserve the project goal: improve flight result ordering beyond lowest price, with NDCG as the north-star metric.
- Keep the first vertical focused on international flight, one-way searches.
- Keep UI desktop-first and close to Snapptrip's result-page reference: RTL Persian, compact operational layout, right filter rail, date price chips, search pill, and compact result cards.
- Treat manual relevance labels as the v1 ground truth until real click/booking/session data is imported.
- Always compare current lowest-price sorting against Smart Sorting with NDCG@5 and NDCG@10.
- Prefer small, explainable ranking changes that can be demoed to Snapptrip stakeholders.

## Workflow

1. Inspect the repo state and read the relevant reference:
   - Product/design continuation: `references/project-context.md`
   - Implementation changes: `references/architecture.md`
   - Next-step planning: `references/roadmap.md`
2. Run the app locally before changing behavior:
   ```bash
   npm install
   copy .env.example .env
   npm run db:generate
   npm run db:push
   npm run db:seed
   npm run dev
   ```
3. For ranking-service work, run the Python service separately:
   ```bash
   python -m pip install -r ranking_service/requirements.txt
   python ranking_service/main.py
   ```
4. Verify changes with:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
5. For visual work, open `http://127.0.0.1:3000` and check desktop layout around 1440px wide.

## Important References

- `references/project-context.md`: original goal, planning decisions, visual source, and current product assumptions.
- `references/architecture.md`: repo structure, data model, APIs, ranking service, and known implementation details.
- `references/roadmap.md`: recommended next milestones and acceptance criteria.

## Guardrails

- Do not remove the price-sort baseline; it is required for comparison.
- Do not optimize only for price; Smart Sorting should incorporate quality features such as stops, duration, baggage, departure comfort, airline/fare quality, seat availability, and eventually observed behavior.
- Do not treat the current small seed dataset as a real model-training dataset. LightGBM/XGBoost need more query groups and labels before their metrics are meaningful.
- Keep `.env`, `node_modules`, `.next`, SQLite runtime files, and Python caches out of git.
