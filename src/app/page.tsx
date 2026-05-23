import { ResultsPage } from "@/components/ResultsPage";
import { evaluateOrders, sortByPrice, sortBySmartScore } from "@/lib/ranking";
import { prisma } from "@/lib/prisma";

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

  return (
    <ResultsPage
      search={search}
      tickets={tickets}
      allTickets={allTickets}
      sort={sort}
      metrics={evaluateOrders(allTickets)}
    />
  );
}
