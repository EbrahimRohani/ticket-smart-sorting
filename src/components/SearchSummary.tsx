import type { SearchQuery } from "@prisma/client";
import { Search } from "lucide-react";
import { cabinLabel, formatJalaliDate, toPersianDigits } from "@/lib/format";

export function SearchSummary({ search }: { search: SearchQuery }) {
  const passengerCount = search.adultCount + search.childCount + search.infantCount;

  return (
    <section className="search-band">
      <div className="page-shell">
        <div className="search-pill" aria-label="خلاصه جستجو">
          <span className="search-pill-part">
            بلیط هواپیما {search.originCityFa} به {search.destinationCityFa}
          </span>
          <span className="search-pill-part">{formatJalaliDate(search.departureDate)}</span>
          <span className="search-pill-part">
            {toPersianDigits(passengerCount)} مسافر، {cabinLabel(search.cabinType)}
          </span>
          <button className="search-button" aria-label="جستجو">
            <Search size={21} />
          </button>
        </div>
      </div>
    </section>
  );
}
