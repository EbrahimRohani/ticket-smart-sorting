import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Smart Sorting | Snapptrip Prototype",
  description: "HiFi prototype for Smart Sorting in Snapptrip international flight results."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
