import type { TicketSolution } from "@prisma/client";
import { BriefcaseBusiness, CalendarDays, Clock3, Plane, UserRoundCheck } from "lucide-react";
import { funnelStageLabel } from "@/lib/funnel";
import {
  cabinLabel,
  fareTypeLabel,
  formatDuration,
  formatPrice,
  toPersianDigits
} from "@/lib/format";
import { FunnelProgressButton } from "./FunnelProgressButton";

type Props = {
  ticket: TicketSolution;
};

export function FlightCard({ ticket }: Props) {
  const discount =
    ticket.originalPrice && ticket.originalPrice > ticket.price
      ? Math.round(((ticket.originalPrice - ticket.price) / ticket.originalPrice) * 100)
      : null;
  const smartScoreLabel =
    ticket.smartScore === null
      ? "نیازمند به‌روزرسانی"
      : toPersianDigits(ticket.smartScore.toFixed(2));

  return (
    <article className="flight-card">
      <div className="flight-card-body">
        <div>
          <div className="route-times">
            <div className="time-block">
              <strong>{toPersianDigits(ticket.departureTime)}</strong>
              <span>تهران ({ticket.originAirportCode})</span>
            </div>
            <div className="route-line" aria-hidden="true" />
            <div className="time-block">
              <strong>{toPersianDigits(ticket.arrivalTime)}</strong>
              <span>استانبول ({ticket.destinationAirportCode})</span>
            </div>
          </div>
          <div className="airline-cell">
            <span className="airline-mark">{ticket.airlineCode}</span>
            <span>{ticket.airlineName}</span>
          </div>
        </div>
        <div className="flight-meta">
          <div className="flight-meta-top">
            <CalendarDays size={15} />
            ۱۲ خرداد
          </div>
          <div className="flight-duration">
            <Clock3 size={15} />
            {formatDuration(ticket.durationMinutes)}
          </div>
          <div className="badges">
            <span className="badge">{cabinLabel(ticket.cabinType)}</span>
            <span className="badge green">{fareTypeLabel(ticket.fareType)}</span>
            <span className="badge">
              <BriefcaseBusiness size={13} />
              {toPersianDigits(ticket.baggageKg)} kg
            </span>
          </div>
        </div>
        <div className="flight-meta">
          <span className="badge">
            <Plane size={13} />
            {ticket.flightNumber}
          </span>
          <div className="badges">
            <span className="badge">
              مرحله قیف {toPersianDigits(ticket.funnelStage)}: {funnelStageLabel(ticket.funnelStage)}
            </span>
            <span className="badge">
              رتبه هوشمند {smartScoreLabel}
            </span>
          </div>
        </div>
      </div>
      <footer className="flight-card-footer">
        <div className="seat-note">
          <UserRoundCheck size={15} />
          <strong>{toPersianDigits(ticket.seatCount)} + صندلی باقی مانده</strong>
        </div>
        <div className="reseller-note">
          قیمت برای هر بزرگسال
          <strong>یک طرفه</strong>
        </div>
        <div className="price-action">
          <div className="price-stack">
            {ticket.originalPrice ? (
              <div className="old-price">
                {discount ? <span className="discount">%{toPersianDigits(discount)}</span> : null}
                {formatPrice(ticket.originalPrice)}
              </div>
            ) : null}
            <div className="price">{formatPrice(ticket.price)}</div>
          </div>
          <FunnelProgressButton
            ticketId={ticket.id}
            searchQueryId={ticket.searchQueryId}
            initialStage={ticket.funnelStage}
            airlineName={ticket.airlineName}
            flightNumber={ticket.flightNumber}
          />
        </div>
      </footer>
    </article>
  );
}
