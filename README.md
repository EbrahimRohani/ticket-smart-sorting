# Smart Sorting Prototype

HiFi prototype for Smart Sorting in Snapptrip international one-way flight results. It mirrors the desktop result-page structure, stores editable ticket solutions in SQLite, and compares lowest-price sorting against Smart Sorting with NDCG.

## Run locally

```bash
npm install
copy .env.example .env
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

## Optional Python ranker

The Next app has a TypeScript fallback scorer, so the UI works without Python. To test LightGBM LambdaRank or XGBoost Ranker:

```bash
python -m pip install -r ranking_service/requirements.txt
python ranking_service/main.py
```

Then set `RANKING_SERVICE_URL=http://127.0.0.1:8001` in `.env` and click `اجرای رتبه‌بندی` in `/admin`.

## Main surfaces

- `/` shows the Snapptrip-style international flight results page.
- `/admin` manages search routes, ticket solutions, funnel-stage relevance labels, and ranking runs.
- `/api/results?searchId=&sort=price|smart` returns ordered ticket data.
- `/api/ranking/run` triggers ranking and persists smart scores plus NDCG metrics.

## NDCG v1

Ticket relevance is derived from the deepest reached funnel step, using a `0-7` scale:

1. solution detail clicked
2. solution selected
3. passengers info confirmed
4. book succeed
5. payment created
6. payment succeed
7. issue succeed

Click `مشاهده پرواز` on a result card to open the funnel-stage modal. The prototype computes NDCG@5 and NDCG@10 for both the current baseline price order and the smart-ranked order.
