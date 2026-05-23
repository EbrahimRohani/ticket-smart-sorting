# Roadmap Reference

## Near-Term Milestones

1. Improve visual fidelity.
   - Compare the prototype against fresh Snapptrip search-result screenshots.
   - Tighten spacing, typography, card proportions, filters, and date chips.
   - Add mobile later; current prototype is desktop-first.

2. Strengthen admin data workflows.
   - Add richer fields for airline quality, supplier, refundability, baggage details, layover airports, and NDC/direct flags.
   - Add CSV import/export for bulk ticket solution data.
   - Add validation and duplicate-flight handling.

3. Improve ranking experiments.
   - Add multiple query groups so LightGBM/XGBoost ranking metrics become meaningful.
   - Keep manual relevance labels for early experiments, then add imported behavior data.
   - Track model runs, feature sets, and metric deltas clearly.

4. Add analysis surfaces.
   - Show side-by-side top-N comparison for baseline vs Smart Sorting in admin.
   - Show per-ticket feature contribution or explanation.
   - Add charts for NDCG deltas across searches.

## Production-Planning Questions

Use the prototype to explore:

- What counts as relevance for Snapptrip: booking, click, checkout start, user satisfaction, supplier margin, or blended utility?
- Which constraints are hard rules: availability, baggage, route validity, supplier eligibility, NDC flags, sanctions/payment limitations, or airline display policy?
- Which features can be available at ranking time with acceptable latency?
- How should Smart Sorting be evaluated offline before A/B tests?
- How should ranking be explainable to product, commercial, and support teams?

## Acceptance Criteria For Next Iterations

- The result page keeps a production-like Snapptrip visual rhythm.
- Admin can add/edit/delete solutions without direct DB access.
- Every ranking run records model type, feature config, and NDCG values.
- Price sorting remains available and comparable.
- New ranking work includes tests for metric calculation and ordering behavior.
- Build, lint, typecheck, and tests pass before pushing.
