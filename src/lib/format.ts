const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(value: string | number) {
  return String(value).replace(/\d/g, (digit) => persianDigits[Number(digit)]);
}

export function formatPrice(price: number) {
  return `${toPersianDigits(new Intl.NumberFormat("en-US").format(price))} تومان`;
}

export function formatCompactPrice(price: number) {
  const million = price / 1_000_000;
  return `${toPersianDigits(million.toFixed(million % 1 === 0 ? 0 : 1))} میلیون`;
}

export function formatJalaliDate(date: Date) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    day: "numeric",
    month: "long"
  }).format(date);
}

export function formatJalaliChip(date: Date) {
  const weekday = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    weekday: "short"
  }).format(date);
  const parts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    month: "2-digit",
    day: "2-digit"
  }).format(date);
  return `${weekday} - ${parts}`;
}

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (remaining === 0) {
    return `${toPersianDigits(hours)} ساعت`;
  }
  return `${toPersianDigits(hours)} ساعت و ${toPersianDigits(remaining)} دقیقه`;
}

export function cabinLabel(cabinType: string) {
  return cabinType === "ECONOMY" ? "اکونومی" : cabinType;
}

export function fareTypeLabel(fareType: string) {
  return fareType === "SYSTEM" ? "سیستمی" : fareType === "CHARTER" ? "چارتری" : fareType;
}

export function stopLabel(stops: number) {
  if (stops === 0) {
    return "بدون توقف";
  }
  return `${toPersianDigits(stops)} توقف`;
}
