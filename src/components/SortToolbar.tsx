import Link from "next/link";
import type { SearchQuery } from "@prisma/client";
import { ArrowDownUp, BrainCircuit, ListFilter } from "lucide-react";
import { toPersianDigits } from "@/lib/format";

type Props = {
  search: SearchQuery;
  count: number;
  sort: "price" | "smart";
  metrics: {
    ndcgAt5Price: number;
    ndcgAt5Smart: number;
    ndcgAt10Price: number;
    ndcgAt10Smart: number;
  };
};

export function SortToolbar({ search, count, sort, metrics }: Props) {
  const searchQuery = `searchId=${search.id}`;

  return (
    <>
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
          NDCG@5 ارزان‌ترین <strong>{metrics.ndcgAt5Price.toFixed(3)}</strong>
        </span>
        <span className="metric-pill smart">
          NDCG@5 هوشمند <strong>{metrics.ndcgAt5Smart.toFixed(3)}</strong>
        </span>
        <span className="metric-pill">
          NDCG@10 ارزان‌ترین <strong>{metrics.ndcgAt10Price.toFixed(3)}</strong>
        </span>
        <span className="metric-pill smart">
          NDCG@10 هوشمند <strong>{metrics.ndcgAt10Smart.toFixed(3)}</strong>
        </span>
      </div>
    </>
  );
}
