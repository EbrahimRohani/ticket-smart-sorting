import type { TicketSolution } from "@prisma/client";
import { ChevronDown, ChevronUp } from "lucide-react";
import { formatCompactPrice, toPersianDigits } from "@/lib/format";

type Props = {
  tickets: TicketSolution[];
};

export function FiltersPanel({ tickets }: Props) {
  const airlines = Array.from(
    new Map(tickets.map((ticket) => [ticket.airlineName, ticket])).values()
  ).slice(0, 5);
  const directCount = tickets.filter((ticket) => ticket.stops === 0).length;
  const oneStopCount = tickets.filter((ticket) => ticket.stops === 1).length;

  return (
    <aside className="filters-panel" aria-label="فیلترها">
      <div className="filters-heading">فیلترها</div>
      <section className="filter-section">
        <div className="filter-section-title">
          <ChevronUp size={18} color="#575eff" />
          <span>تعداد توقف</span>
          <span className="new-chip">جدید</span>
        </div>
        <label className="filter-option">
          <input type="checkbox" />
          <span>بدون توقف</span>
          <span className="filter-extra">{toPersianDigits(directCount)}</span>
        </label>
        <label className="filter-option">
          <input type="checkbox" />
          <span>۱ توقف</span>
          <span className="filter-extra">{toPersianDigits(oneStopCount)}</span>
        </label>
        <label className="filter-option">
          <input type="checkbox" />
          <span>۲ توقف و بیشتر</span>
          <span className="filter-extra">۰</span>
        </label>
      </section>
      <section className="filter-section">
        <div className="filter-section-title">
          <ChevronUp size={18} color="#575eff" />
          <span>ایرلاین</span>
        </div>
        {airlines.map((ticket) => (
          <label className="filter-option" key={ticket.airlineName}>
            <input type="checkbox" />
            <span>{ticket.airlineName}</span>
            <span className="filter-extra">{formatCompactPrice(ticket.price)}</span>
          </label>
        ))}
        <button className="more-link" type="button">
          موارد بیشتر
          <ChevronDown size={14} />
        </button>
      </section>
      <section className="filter-section">
        <div className="filter-section-title">
          <ChevronUp size={18} color="#575eff" />
          <span>بار مجاز</span>
        </div>
        <label className="filter-option">
          <input type="checkbox" />
          <span>تا ۲۰ کیلوگرم</span>
        </label>
        <label className="filter-option">
          <input type="checkbox" />
          <span>۲۱ تا ۴۰ کیلوگرم</span>
        </label>
      </section>
      <section className="filter-section">
        <div className="filter-section-title">
          <ChevronUp size={18} color="#575eff" />
          <span>زمان حرکت</span>
        </div>
        <div className="range">
          <div className="range-scale">
            <span>۰۰:۰۰</span>
            <span>۲۴:۰۰</span>
          </div>
          <div className="range-track" />
        </div>
      </section>
    </aside>
  );
}
