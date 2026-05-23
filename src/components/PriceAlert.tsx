import { Bell } from "lucide-react";

export function PriceAlert() {
  return (
    <div className="price-alert">
      <Bell size={22} color="#e4a900" />
      <strong>اطلاع از کاهش قیمت‌ها</strong>
      <span className="switch" aria-hidden="true" />
    </div>
  );
}
