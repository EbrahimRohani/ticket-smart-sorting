import { formatCompactPrice, formatJalaliChip } from "@/lib/format";

type Props = {
  departureDate: Date;
  basePrice: number;
};

const offsets = [-3, -2, -1, 0, 1, 2, 3];
const priceDeltas = [970000, 160000, 970000, 0, 297000, -1358000, -2925000];

export function DateChips({ departureDate, basePrice }: Props) {
  const chips = offsets.map((offset, index) => {
    const date = new Date(departureDate);
    date.setDate(date.getDate() + offset);
    const price = Math.max(basePrice + priceDeltas[index], 0);
    return { date, price, active: offset === 0 };
  });
  const lowest = Math.min(...chips.map((chip) => chip.price));

  return (
    <div className="date-chips" aria-label="قیمت روزهای نزدیک">
      {chips.map((chip) => {
        const className = [
          "date-chip",
          chip.active ? "active" : "",
          chip.price === lowest ? "lowest" : "",
          chip.price > basePrice + 500000 ? "expensive" : ""
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <div className={className} key={chip.date.toISOString()}>
            <span>{formatJalaliChip(chip.date)}</span>
            <strong>{formatCompactPrice(chip.price).replace(" میلیون", "")}</strong>
          </div>
        );
      })}
    </div>
  );
}
