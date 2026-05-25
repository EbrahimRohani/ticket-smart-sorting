from __future__ import annotations

from math import log2
import os
from typing import Dict, List, Literal

import numpy as np
from fastapi import FastAPI
from pydantic import BaseModel, Field


FEATURE_ORDER = [
    "manual_relevance_score",
    "price",
    "inverse_price_score",
    "duration_minutes",
    "inverse_duration_score",
    "stops",
    "baggage_kg",
    "seat_count",
    "departure_minute",
    "departure_comfort_score",
]

app = FastAPI(title="Snapptrip Smart Sorting Ranker")


class TicketPayload(BaseModel):
    id: str
    relevance: int = Field(ge=0, le=7)
    features: Dict[str, float]


class RankRequest(BaseModel):
    search_query_id: str
    model_type: Literal["lightgbm", "xgboost", "heuristic"] = "lightgbm"
    tickets: List[TicketPayload]


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/rank/train")
def train(request: RankRequest) -> dict:
    if len(request.tickets) == 0:
        return empty_response(request.model_type)

    matrix = np.array([feature_row(ticket) for ticket in request.tickets], dtype=float)
    labels = np.array([ticket.relevance for ticket in request.tickets], dtype=float)
    fallback = heuristic_scores(request.tickets)
    scores = fallback
    model_type = "heuristic"

    if request.model_type == "lightgbm" and has_trainable_labels(labels):
        try:
            from lightgbm import LGBMRanker

            model = LGBMRanker(
                objective="lambdarank",
                metric="ndcg",
                n_estimators=48,
                learning_rate=0.08,
                num_leaves=12,
                random_state=42,
            )
            model.fit(matrix, labels, group=[len(labels)])
            model_scores = normalize(model.predict(matrix))
            scores, model_type = calibrated_scores(
                model_scores, fallback, "lightgbm-lambdarank"
            )
        except Exception:
            scores = fallback
            model_type = "heuristic-lightgbm-fallback"

    if request.model_type == "xgboost" and has_trainable_labels(labels):
        try:
            from xgboost import XGBRanker

            model = XGBRanker(
                objective="rank:ndcg",
                n_estimators=48,
                learning_rate=0.08,
                max_depth=4,
                random_state=42,
            )
            model.fit(matrix, labels, qid=np.zeros(len(labels)))
            model_scores = normalize(model.predict(matrix))
            scores, model_type = calibrated_scores(
                model_scores, fallback, "xgboost-rank-ndcg"
            )
        except Exception:
            scores = fallback
            model_type = "heuristic-xgboost-fallback"

    price_order = sorted(request.tickets, key=lambda ticket: ticket.features.get("price", 0))
    smart_order = [
        ticket
        for _, ticket in sorted(
            zip(scores, request.tickets), key=lambda pair: pair[0], reverse=True
        )
    ]

    return {
        "model_type": model_type,
        "scores": {
            ticket.id: float(score) for ticket, score in zip(request.tickets, scores)
        },
        "metrics": {
            "ndcg_at_5_price": round(ndcg([ticket.relevance for ticket in price_order], 5), 3),
            "ndcg_at_5_smart": round(ndcg([ticket.relevance for ticket in smart_order], 5), 3),
            "ndcg_at_10_price": round(ndcg([ticket.relevance for ticket in price_order], 10), 3),
            "ndcg_at_10_smart": round(ndcg([ticket.relevance for ticket in smart_order], 10), 3),
        },
        "feature_config": ",".join(FEATURE_ORDER),
    }


def empty_response(model_type: str) -> dict:
    return {
        "model_type": model_type,
        "scores": {},
        "metrics": {
            "ndcg_at_5_price": 0,
            "ndcg_at_5_smart": 0,
            "ndcg_at_10_price": 0,
            "ndcg_at_10_smart": 0,
        },
        "feature_config": ",".join(FEATURE_ORDER),
    }


def feature_row(ticket: TicketPayload) -> list[float]:
    return [float(ticket.features.get(feature, 0)) for feature in FEATURE_ORDER]


def has_trainable_labels(labels: np.ndarray) -> bool:
    return len(labels) >= 3 and len(set(labels.tolist())) > 1


def heuristic_scores(tickets: list[TicketPayload]) -> np.ndarray:
    scores = []
    for ticket in tickets:
        features = ticket.features
        relevance_score = min(max(float(ticket.relevance), 0), 7)
        quality_score = (
            features.get("inverse_price_score", 0) * 0.42
            + max(0, 1 - features.get("stops", 0) * 0.38) * 0.2
            + features.get("inverse_duration_score", 0) * 0.16
            + min(features.get("baggage_kg", 0) / 35, 1) * 0.1
            + min(features.get("seat_count", 0) / 9, 1) * 0.06
            + features.get("departure_comfort_score", 0) * 0.06
        )
        score = (relevance_score + quality_score * 0.01) / 7.01
        scores.append(score)
    return normalize(np.array(scores, dtype=float))


def normalize(values: np.ndarray) -> np.ndarray:
    if len(values) == 0:
        return values
    min_value = float(np.min(values))
    max_value = float(np.max(values))
    if max_value == min_value:
        return np.ones_like(values)
    return (values - min_value) / (max_value - min_value)


def calibrated_scores(model_scores: np.ndarray, fallback_scores: np.ndarray, model_type: str) -> tuple[np.ndarray, str]:
    if len(model_scores) == 0 or float(np.std(model_scores)) < 1e-6:
        return fallback_scores, f"{model_type}-heuristic-calibrated"
    return normalize(model_scores * 0.7 + fallback_scores * 0.3), model_type


def dcg(labels: list[int], k: int) -> float:
    return sum((2**label - 1) / log2(index + 2) for index, label in enumerate(labels[:k]))


def ndcg(labels: list[int], k: int) -> float:
    ideal = dcg(sorted(labels, reverse=True), k)
    return 0 if ideal == 0 else dcg(labels, k) / ideal


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=int(os.getenv("PORT", "8001")))
