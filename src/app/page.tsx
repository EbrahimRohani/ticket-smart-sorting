import { ResultsPage } from "@/components/ResultsPage";
import { evaluateOrders, sortByPrice, sortBySmartScore } from "@/lib/ranking";
import { prisma } from "@/lib/prisma";
import {
  buildSessionNdcgMetrics,
  findLatestCompletedSessionPair
} from "@/lib/session-metrics";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams?: Promise<{
    searchId?: string;
    sort?: string;
  }>;
};

export default async function Home({ searchParams }: PageProps) {
  const params = (await searchParams) ?? {};
  const sort = params.sort === "smart" ? "smart" : "price";
  const search =
    (params.searchId
      ? await prisma.searchQuery.findUnique({ where: { id: params.searchId } })
      : null) ??
    (await prisma.searchQuery.findFirst({
      orderBy: { createdAt: "asc" }
    }));

  if (!search) {
    return (
      <main className="admin-page">
        <div className="admin-shell">
          <section className="admin-hero">
            <div>
              <h1>هنوز داده‌ای وجود ندارد</h1>
              <p>ابتدا دیتابیس را seed کنید یا از صفحه مدیریت یک مسیر جستجو بسازید.</p>
            </div>
            <a className="secondary-button" href="/admin">
              مدیریت داده‌ها
            </a>
          </section>
        </div>
      </main>
    );
  }

  const allTickets = await prisma.ticketSolution.findMany({
    where: { searchQueryId: search.id },
    orderBy: { price: "asc" }
  });
  const tickets = sort === "smart" ? sortBySmartScore(allTickets) : sortByPrice(allTickets);
  const currentMetrics = evaluateOrders(allTickets);
  const recentRuns = await prisma.rankingRun.findMany({
    where: { searchQueryId: search.id },
    orderBy: { createdAt: "desc" },
    take: 50
  });
  const sessionPair = findLatestCompletedSessionPair(recentRuns);
  const comparisonMetrics = sessionPair
    ? buildSessionNdcgMetrics(allTickets, sessionPair, 10)
    : {
        ndcgAt10Cheapest: currentMetrics.ndcgAt10Price,
        ndcgAt10Before: currentMetrics.ndcgAt10Smart,
        ndcgAt10After: currentMetrics.ndcgAt10Smart
      };

  return (
    <ResultsPage
      search={search}
      tickets={tickets}
      allTickets={allTickets}
      sort={sort}
      metrics={comparisonMetrics}
    />
  );
}
