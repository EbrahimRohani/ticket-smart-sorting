import Link from "next/link";
import { BrainCircuit, Home, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { createSearchAction, createTicketAction, deleteTicketAction, runRankingAction, updateTicketAction } from "./actions";
import { funnelStageLabel } from "@/lib/funnel";
import { formatJalaliDate, formatPrice, toPersianDigits } from "@/lib/format";
import { prisma } from "@/lib/prisma";

type AdminPageProps = {
  searchParams?: Promise<{ searchId?: string }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const params = (await searchParams) ?? {};
  const searches = await prisma.searchQuery.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { tickets: true } } }
  });
  const activeSearchId = params.searchId ?? searches[0]?.id;
  const activeSearch = activeSearchId
    ? await prisma.searchQuery.findUnique({
        where: { id: activeSearchId },
        include: {
          tickets: { orderBy: { price: "asc" } },
          rankingRuns: { orderBy: { createdAt: "desc" }, take: 5 }
        }
      })
    : null;

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <section className="admin-hero">
          <div>
            <h1>مدیریت داده‌های Smart Sorting</h1>
            <p>مسیرهای جستجو، ticket solutionها، relevance labelها و اجرای رتبه‌بندی هوشمند.</p>
          </div>
          <div className="form-actions">
            <Link className="secondary-button" href="/">
              <Home size={15} />
              صفحه نتایج
            </Link>
            {activeSearch ? (
              <form action={runRankingAction}>
                <input type="hidden" name="searchQueryId" value={activeSearch.id} />
                <button className="primary-button" type="submit">
                  <BrainCircuit size={16} />
                  اجرای رتبه‌بندی
                </button>
              </form>
            ) : null}
          </div>
        </section>

        <div className="admin-grid">
          <aside className="admin-card">
            <h2>مسیرهای جستجو</h2>
            <div className="search-list">
              {searches.map((search) => (
                <Link
                  className={`search-item ${search.id === activeSearch?.id ? "active" : ""}`}
                  href={`/admin?searchId=${search.id}`}
                  key={search.id}
                >
                  <strong>
                    {search.originCityFa} به {search.destinationCityFa}
                  </strong>
                  <div>
                    {formatJalaliDate(search.departureDate)} - {toPersianDigits(search._count.tickets)} پرواز
                  </div>
                </Link>
              ))}
            </div>

            <h2 style={{ marginTop: 24 }}>افزودن مسیر</h2>
            <form action={createSearchAction} className="form-grid single">
              <Field label="کد مبدا" name="originCode" defaultValue="THR_city" />
              <Field label="شهر مبدا" name="originCityFa" defaultValue="تهران" />
              <Field label="فرودگاه مبدا" name="originAirportCode" defaultValue="IKA" />
              <Field label="کد مقصد" name="destinationCode" defaultValue="IST_city" />
              <Field label="شهر مقصد" name="destinationCityFa" defaultValue="استانبول" />
              <Field label="فرودگاه مقصد" name="destinationAirportCode" defaultValue="IST" />
              <Field label="تاریخ میلادی حرکت" name="departureDate" type="date" defaultValue="2026-06-02" />
              <Field label="بزرگسال" name="adultCount" type="number" defaultValue="1" />
              <input type="hidden" name="childCount" value="0" />
              <input type="hidden" name="infantCount" value="0" />
              <input type="hidden" name="cabinType" value="ECONOMY" />
              <button className="secondary-button" type="submit">
                <Plus size={15} />
                ساخت مسیر
              </button>
            </form>
          </aside>

          <section className="admin-card">
            {activeSearch ? (
              <>
                <h2>
                  پروازهای {activeSearch.originCityFa} به {activeSearch.destinationCityFa}
                </h2>
                <p style={{ color: "var(--color-text-medium)", marginTop: -8 }}>
                  آخرین قیمت پایه:{" "}
                  {activeSearch.tickets[0] ? formatPrice(activeSearch.tickets[0].price) : "بدون داده"}
                </p>
                <form action={createTicketAction} className="form-grid">
                  <input type="hidden" name="searchQueryId" value={activeSearch.id} />
                  <Field label="Airline" name="airlineName" defaultValue="Ava" />
                  <Field label="کد ایرلاین" name="airlineCode" defaultValue="AVA" />
                  <Field label="شماره پرواز" name="flightNumber" defaultValue="AVA 100" />
                  <Field label="حرکت" name="departureTime" defaultValue="09:00" />
                  <Field label="رسیدن" name="arrivalTime" defaultValue="11:30" />
                  <Field label="مدت سفر دقیقه" name="durationMinutes" type="number" defaultValue="180" />
                  <Field label="توقف" name="stops" type="number" defaultValue="0" />
                  <Field label="بار kg" name="baggageKg" type="number" defaultValue="25" />
                  <Field label="صندلی" name="seatCount" type="number" defaultValue="9" />
                  <Field label="قیمت" name="price" type="number" defaultValue="25000000" />
                  <Field label="قیمت قبل" name="originalPrice" type="number" />
                  <Field label="مرحله قیف 0-7" name="funnelStage" type="number" defaultValue="0" />
                  <input type="hidden" name="fareType" value="SYSTEM" />
                  <button className="secondary-button" type="submit">
                    <Plus size={15} />
                    افزودن پرواز
                  </button>
                </form>

                <h2 style={{ marginTop: 28 }}>ویرایش پروازها</h2>
                {activeSearch.tickets.map((ticket) => (
                  <form action={updateTicketAction} className="ticket-admin-row" key={ticket.id}>
                    <input type="hidden" name="ticketId" value={ticket.id} />
                    <input type="hidden" name="searchQueryId" value={activeSearch.id} />
                    <Field label="Airline" name="airlineName" defaultValue={ticket.airlineName} compact />
                    <Field label="Code" name="airlineCode" defaultValue={ticket.airlineCode} compact />
                    <Field label="Flight" name="flightNumber" defaultValue={ticket.flightNumber} compact />
                    <Field label="Dep" name="departureTime" defaultValue={ticket.departureTime} compact />
                    <Field label="Arr" name="arrivalTime" defaultValue={ticket.arrivalTime} compact />
                    <Field label="Dur" name="durationMinutes" type="number" defaultValue={String(ticket.durationMinutes)} compact />
                    <Field label="Price" name="price" type="number" defaultValue={String(ticket.price)} compact />
                    <Field label="Funnel" name="funnelStage" type="number" defaultValue={String(ticket.funnelStage)} compact />
                    <input type="hidden" name="stops" value={ticket.stops} />
                    <input type="hidden" name="baggageKg" value={ticket.baggageKg} />
                    <input type="hidden" name="seatCount" value={ticket.seatCount} />
                    <input type="hidden" name="originalPrice" value={ticket.originalPrice ?? ""} />
                    <button className="secondary-button" type="submit" title="ذخیره">
                      <Save size={15} />
                    </button>
                    <button
                      className="danger-button"
                      formAction={deleteTicketAction}
                      type="submit"
                      title="حذف"
                    >
                      <Trash2 size={15} />
                    </button>
                  </form>
                ))}

                <div className="funnel-legend">
                  <strong>راهنمای مرحله قیف:</strong>
                  {Array.from({ length: 8 }, (_, stage) => (
                    <span key={stage}>
                      {toPersianDigits(stage)}: {funnelStageLabel(stage)}
                    </span>
                  ))}
                </div>

                <h2 style={{ marginTop: 28 }}>آخرین اجراها</h2>
                <div className="search-list">
                  {activeSearch.rankingRuns.length === 0 ? (
                    <p style={{ color: "var(--color-text-medium)" }}>هنوز اجرایی ثبت نشده است.</p>
                  ) : (
                    activeSearch.rankingRuns.map((run) => (
                      <div className="search-item" key={run.id}>
                        <strong>
                          <RefreshCw size={14} /> {run.modelType}
                        </strong>
                        <div>
                          NDCG@5: {run.ndcgAt5Price.toFixed(3)} → {run.ndcgAt5Smart.toFixed(3)}
                        </div>
                        <div>
                          NDCG@10: {run.ndcgAt10Price.toFixed(3)} → {run.ndcgAt10Smart.toFixed(3)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <p>برای شروع یک مسیر جستجو بسازید.</p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue = "",
  compact = false
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  compact?: boolean;
}) {
  return (
    <label className="form-field">
      {!compact ? <span>{label}</span> : <span>{label}</span>}
      <input name={name} type={type} defaultValue={defaultValue} />
    </label>
  );
}
