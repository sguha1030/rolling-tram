"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BRAND } from "@/lib/data";
import { useTram } from "@/lib/store";

const NAV = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/route", label: "Route", icon: "route" },
  { href: "/cart", label: "Cart", icon: "cart" },
  { href: "/track", label: "Track", icon: "track" },
];

function NavIcon({ name, active }: { name: string; active: boolean }) {
  const stroke = active ? "#0F3D2E" : "#0F3D2E80";
  const common = { stroke, strokeWidth: 1.8, fill: "none", strokeLinecap: "round" as const };
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5">
      {name === "home" && <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" {...common} />}
      {name === "route" && (
        <>
          <circle cx="6" cy="6" r="2.4" {...common} />
          <circle cx="18" cy="18" r="2.4" {...common} />
          <path d="M6 8.4v4.1a3.5 3.5 0 0 0 3.5 3.5H18" {...common} />
        </>
      )}
      {name === "cart" && (
        <>
          <path d="M4 5h2l2.2 9.4a2 2 0 0 0 2 1.6h6.4a2 2 0 0 0 2-1.5L20 8H7" {...common} />
          <circle cx="10" cy="19" r="1.4" {...common} />
          <circle cx="17" cy="19" r="1.4" {...common} />
        </>
      )}
      {name === "track" && (
        <>
          <circle cx="12" cy="12" r="8" {...common} />
          <path d="M12 7.5V12l3 2" {...common} />
        </>
      )}
    </svg>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, orders, lastOrderId } = useTram();
  const isHome = pathname === "/";
  const trackHref = `/track/${lastOrderId ?? orders[0]?.id ?? "TRT-0041"}`;

  return (
    <div className="tram-shell flex flex-col pb-24">
      <header className="sticky top-0 z-30 border-b border-tram-brass/25 bg-tram-green text-tram-cream">
        <div className="flex items-center gap-3 px-4 py-3">
          {!isHome && (
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Go back"
              className="-ml-1 rounded-full p-1.5 text-tram-cream/80 transition hover:bg-white/10"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5">
                <path
                  d="M15 5l-7 7 7 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/images/logo-192.png"
              alt=""
              width={34}
              height={34}
              className="rounded-full ring-1 ring-tram-brass/50"
            />
            <span className="leading-none">
              <span className="block font-display text-[15px] tracking-wide text-tram-cream">
                THE ROLLING TRAM
              </span>
              <span className="block text-[9px] uppercase tracking-[0.3em] text-tram-brass">
                {BRAND.subtitle}
              </span>
            </span>
          </Link>
          <Link
            href="/cart"
            aria-label={`Cart, ${cartCount} items`}
            className="relative ml-auto rounded-full p-2 transition hover:bg-white/10"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5">
              <path
                d="M4 5h2l2.2 9.4a2 2 0 0 0 2 1.6h6.4a2 2 0 0 0 2-1.5L20 8H7"
                fill="none"
                stroke="#F6EEDC"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="10" cy="19" r="1.4" fill="none" stroke="#F6EEDC" strokeWidth="1.8" />
              <circle cx="17" cy="19" r="1.4" fill="none" stroke="#F6EEDC" strokeWidth="1.8" />
            </svg>
            {cartCount > 0 && (
              <span
                data-testid="cart-badge"
                className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-tram-brass px-1 text-[10px] font-bold text-tram-ink"
              >
                {cartCount}
              </span>
            )}
          </Link>
        </div>
        <div className="h-[3px] w-full bg-tram-rails" />
      </header>

      <main className="flex-1">{children}</main>

      <a
        href={`https://wa.me/${BRAND.whatsapp.replace(/[^0-9]/g, "")}`}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-24 right-[max(1rem,calc(50%-240px+1rem))] z-30 flex items-center gap-2 rounded-full bg-[#128C7E] px-4 py-3 text-xs font-semibold text-white shadow-lift"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
          <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2m0 2a8 8 0 1 1-4.1 14.9l-.4-.2-2.6.7.7-2.5-.3-.4A8 8 0 0 1 12 4m-3.3 4c-.2 0-.5 0-.7.4-.3.4-.9 1-.9 2.3s1 2.6 1.1 2.8c.1.2 1.8 3 4.5 4 .6.3 1.1.4 1.5.5.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.2.1-1.3l-.6-.3-1.6-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.2-.1-1-.4-2-1.3-.7-.6-1.2-1.4-1.4-1.7-.1-.2 0-.4.1-.5l.4-.5.3-.5v-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4z" />
        </svg>
        Chat
      </a>

      <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-tram-green/10 bg-tram-paper/95 backdrop-blur">
        <div className="grid grid-cols-4">
          {NAV.map((item) => {
            const href = item.href === "/track" ? trackHref : item.href;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href === "/track" ? "/track" : item.href);
            return (
              <Link
                key={item.label}
                href={href}
                className={`flex flex-col items-center gap-1 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                  active ? "text-tram-green" : "text-tram-green/50"
                }`}
              >
                <span className="relative">
                  <NavIcon name={item.icon} active={active} />
                  {item.icon === "cart" && cartCount > 0 && (
                    <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-tram-chilli px-1 text-[9px] font-bold text-white">
                      {cartCount}
                    </span>
                  )}
                </span>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
