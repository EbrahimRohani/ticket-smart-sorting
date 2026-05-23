import type { SearchQuery, TicketSolution } from "@prisma/client";
import { Settings } from "lucide-react";
import { DateChips } from "./DateChips";
import { FiltersPanel } from "./FiltersPanel";
import { FlightCard } from "./FlightCard";
import { Header } from "./Header";
import { PriceAlert } from "./PriceAlert";
import { SearchSummary } from "./SearchSummary";
import { SortToolbar } from "./SortToolbar";

type Props = {
  search: SearchQuery;
  tickets: TicketSolution[];
  allTickets: TicketSolution[];
  sort: "price" | "smart";
  metrics: {
    ndcgAt5Price: number;
    ndcgAt5Smart: number;
    ndcgAt10Price: number;
    ndcgAt10Smart: number;
  };
};

export function ResultsPage({ search, tickets, allTickets, sort, metrics }: Props) {
  const basePrice = Math.min(...allTickets.map((ticket) => ticket.price));

  return (
    <>
      <Header />
      <SearchSummary search={search} />
      <main className="page-shell results">
        <div className="top-row">
          <DateChips departureDate={search.departureDate} basePrice={basePrice} />
          <PriceAlert />
        </div>
        <div className="results-grid">
          <section className="results-column">
            <SortToolbar search={search} count={allTickets.length} sort={sort} metrics={metrics} />
            <div className="flight-list">
              {tickets.map((ticket) => (
                <FlightCard key={ticket.id} ticket={ticket} />
              ))}
            </div>
          </section>
          <FiltersPanel tickets={allTickets} />
        </div>
      </main>
      <a className="admin-link" href="/admin">
        <Settings size={16} />
        مدیریت داده‌ها
      </a>
    </>
  );
}
