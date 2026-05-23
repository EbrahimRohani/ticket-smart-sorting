# Project Context

## Origin

The project started as a HiFi prototype for Snapptrip's Smart Sorting feature in ticket verticals. The current product issue is that search results are sorted mostly by lowest price, but the cheapest solution is not necessarily the best user-facing solution.

Initial scope:

- Vertical: International Flight.
- Search type: one-way.
- First visual target: Snapptrip international flight search results page.
- Reference URL used during planning:
  `https://www.snapptrip.com/inter-flights/THR_city/IST_city?adultCount=1&childCount=0&infantCount=0&departureDate=2026-06-02&source=searchBox&dateType=jalali&cabinType=ECONOMY`
- Screenshot characteristics:
  - Desktop Snapptrip result page.
  - Header with Snapptrip branding, support/account links.
  - Centered rounded search pill.
  - Horizontal date/price chips.
  - Price-alert toggle.
  - Right-side filter panel.
  - Compact result cards with airline, time line, route airports, badges, remaining seats, and red CTA.

## Planning Decisions

- Build a full-stack Next.js prototype.
- Use SQLite with Prisma for editable local ticket-solution data.
- Add an internal admin UI, not only fixtures or direct DB edits.
- Add a Python ranking service for LightGBM LambdaRank and XGBoost Ranker experiments.
- Use manual relevance labels at first.
- Demonstrate Smart Sorting with a toggle between baseline price sorting and smart-ranked order.
- Support any international one-way route in schema/admin, while seed data starts with THR to IST.
- North-star metric: improve NDCG.

## Current Product Assumptions

- Manual relevance labels use a `0-4` scale.
- The UI should expose NDCG@5 and NDCG@10 for price baseline and Smart Sorting.
- Smart Sorting should eventually learn from real behavioral and business data, but v1 should remain explainable and controllable.
- Seed data intentionally contains cases where the cheapest solution is not the most relevant.

## Snapptrip Design Cues

Use Snapptrip's practical travel-commerce visual language:

- RTL Persian UI, `dir="rtl"`, `lang="fa"`.
- White surfaces, thin neutral borders, dim page background.
- Primary red `#ed071a` for purchase CTA.
- Secondary blue `#575eff` for support actions and smart-sort emphasis.
- 8px radius for common panels and controls.
- Dense but readable information hierarchy.
- Avoid marketing-style hero sections; this is an operational search-results surface.
