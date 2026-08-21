"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTram } from "@/lib/store";

const TABS = [
  { href: "/admin", label: "Weekend Orders" },
  { href: "/admin/menu", label: "Menu & Capacity" },
  { href: "/admin/analytics", label: "Phase 0 Analytics" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { resetDemo } = useTram();

  return (
    <div className="min-h-screen bg-tram-paper">
      <header className="bg-tram-green text-tram-cream">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-4">
          <Image
            src="/images/logo-192.png"
            alt=""
            width={38}
            height={38}
            className="rounded-full ring-1 ring-tram-brass/50"
          />
          <div className="leading-tight">
            <p className="font-display text-base tracking-wide">THE ROLLING TRAM</p>
            <p className="text-[9px] uppercase tracking-[0.3em] text-tram-brass">
              Founder Console
            </p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Reset all demo data to the seeded weekend?")) resetDemo();
              }}
              className="rounded-full border border-tram-cream/25 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-tram-cream/70"
            >
              Reset demo
            </button>
            <Link
              href="/"
              className="rounded-full bg-tram-brass px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-tram-ink"
            >
              Customer app
            </Link>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 px-5">
          {TABS.map((tab) => {
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`rounded-t-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] ${
                  active
                    ? "bg-tram-paper text-tram-green"
                    : "text-tram-cream/65 hover:text-tram-cream"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-6">{children}</main>
    </div>
  );
}
