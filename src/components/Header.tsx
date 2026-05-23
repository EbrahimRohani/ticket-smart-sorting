import Link from "next/link";
import { Building2, ChevronDown, Headphones, Luggage } from "lucide-react";

export function Header() {
  return (
    <header className="app-header">
      <div className="header-shell">
        <Link className="brand" href="/" aria-label="snapptrip smart sorting">
          <span className="brand-mark">اسنپ</span>
          <span>تریپ</span>
        </Link>
        <nav className="header-nav" aria-label="ناوبری اصلی">
          <a className="icon-link" href="#">
            خدمات مسافرتی
            <ChevronDown size={16} />
          </a>
          <a href="#">آژانس ها و شرکت ها</a>
        </nav>
        <div className="header-actions">
          <a className="icon-link" href="#">
            <Luggage size={18} />
            سفرهای من
          </a>
          <a className="icon-link" href="#">
            <Headphones size={18} />
            پشتیبانی
          </a>
          <a className="icon-link" href="#">
            <Building2 size={18} />
          </a>
          <button className="login-button">ورود | ثبت نام</button>
        </div>
      </div>
    </header>
  );
}
