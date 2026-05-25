import Link from "next/link";
import type { SearchQuery } from "@prisma/client";
import { ArrowDownUp, BrainCircuit, ListFilter } from "lucide-react";
import { toPersianDigits } from "@/lib/format";

type Props = {
  search: SearchQuery;
  count: number;
  sort: "price" | "smart";
  metrics: {
    ndcgAt10Cheapest: number;
    ndcgAt10Before: number;
    ndcgAt10After: number;
  };
};

export function SortToolbar({ search, count, sort, metrics }: Props) {
  const searchQuery = `searchId=${search.id}`;
  const ndcgGain = metrics.ndcgAt10After - metrics.ndcgAt10Before;
  const ndcgGainLabel = `${ndcgGain >= 0 ? "+" : ""}${ndcgGain.toFixed(3)}`;

  return (
    <div className="sort-toolbar-sticky">
      <div className="toolbar">
        <h1>
          {toPersianDigits(count)} پرواز {search.originCityFa} به {search.destinationCityFa}
        </h1>
        <div className="sort-links" aria-label="مرتب‌سازی">
          <Link
            className={`sort-link ${sort === "price" ? "active" : ""}`}
            href={`/?${searchQuery}&sort=price`}
          >
            <ArrowDownUp size={15} />
            ارزان‌ترین
          </Link>
          <Link
            className={`sort-link ${sort === "smart" ? "active" : ""}`}
            href={`/?${searchQuery}&sort=smart`}
          >
            <BrainCircuit size={15} />
            مرتب‌سازی هوشمند
          </Link>
          <span className="sort-link">
            <ListFilter size={15} />
            مرتب‌سازی
          </span>
        </div>
      </div>
      <div className="metrics-strip" aria-label="مقایسه NDCG">
        <span className="metric-pill">
          NDCG@10 | Cheapest <strong>{metrics.ndcgAt10Cheapest.toFixed(3)}</strong>
        </span>
        <span className="metric-pill">
          NDCG@10 | Before <strong>{metrics.ndcgAt10Before.toFixed(3)}</strong>
        </span>
        <span className="metric-pill smart">
          NDCG@10 | After <strong>{metrics.ndcgAt10After.toFixed(3)}</strong>
        </span>
        <span className="metric-pill smart">
          NDCG@10 | Gain <strong>{ndcgGainLabel}</strong>
        </span>
      </div>
    </div>
  );
}
