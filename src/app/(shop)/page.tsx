"use client";

import Image from "next/image";
import Link from "next/link";
import { BRAND, stopIsBoarding, stops } from "@/lib/data";
import { money } from "@/lib/format";
import { useTram } from "@/lib/store";
import { CapacityMeter } from "@/components/CapacityMeter";
import { ProductImage } from "@/components/ProductImage";
import { TramMark } from "@/components/TramMark";

export default function HomePage() {
  const { products, remaining, slots } = useTram();
  const activeStops = stops.filter((s) => stopIsBoarding(s, products));
  const featured = products.filter((p) => p.active).slice(0, 3);
  const slotsLeft = slots.reduce((s, x) => s + Math.max(0, x.capacity - x.booked), 0);

  return (
    <div className="animate-fadeUp">
      <section className="relative overflow-hidden bg-tram-green px-5 pb-10 pt-6 text-tram-cream">
        <div className="absolute inset-x-0 top-1/2 h-px bg-tram-brass/25" />
        <div className="pointer-events-none absolute inset-x-0 top-[46%] text-tram-brass/40">
          <div className="animate-roll w-fit">
            <TramMark className="h-6 w-10" />
          </div>
        </div>

        <div className="relative flex flex-col items-center text-center">
          <Image
            src="/images/logo-512.png"
            alt="The Rolling Tram"
            width={220}
            height={220}
            priority
            className="w-[190px] rounded-2xl"
          />
          <p className="mt-3 font-display text-lg italic text-tram-brass">
            {BRAND.tagline}
          </p>
          <p className="mt-2 max-w-[300px] text-xs leading-relaxed text-tram-cream/75">
            Kolkata street food, cooked in small weekend batches and delivered hot to
            your door.
          </p>
        </div>
      </section>

      <section className="px-4 pt-5">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between bg-tram-deep px-4 py-2.5 text-tram-cream">
            <span className="label text-tram-brass">This Weekend&apos;s Route</span>
            <span className="font-ticket text-[11px] text-tram-cream/70">
              Sat 22 – Sun 23 Aug
            </span>
          </div>
          <div className="divide-y divide-tram-green/10">
            {activeStops.map((stop) => (
              <Link
                key={stop.id}
                href={`/stop/${stop.id}`}
                className="flex items-center gap-3 px-4 py-3 transition hover:bg-tram-green/[0.04]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-tram-brass bg-tram-brass/15 font-ticket text-xs font-bold text-tram-green">
                  {stop.number}
                </span>
                <span className="flex-1">
                  <span className="block font-display text-[15px] text-tram-ink">
                    Now Boarding: {stop.name}
                  </span>
                  <span className="block text-[11px] text-tram-ink/55">
                    {stop.tagline}
                  </span>
                </span>
                <span className="chip bg-tram-moss/12 text-tram-moss">Open</span>
              </Link>
            ))}
          </div>
          <div className="dashed-rule mx-4 h-px" />
          <div className="flex items-center justify-between px-4 py-3 text-[11px] text-tram-ink/60">
            <span>{BRAND.cutoffNote}</span>
            <span className="font-ticket font-bold text-tram-green">
              {slotsLeft} seats
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          <Link href="/route" className="btn-gold w-full text-base tracking-[0.12em]">
            BOARD THE TRAM
          </Link>
          <Link href="/route" className="btn-outline w-full">
            View this weekend&apos;s route
          </Link>
        </div>
      </section>

      <section className="px-4 pb-8 pt-7">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-display text-xl text-tram-ink">On board today</h2>
          <Link href="/route" className="text-xs font-semibold text-tram-moss">
            See all stops →
          </Link>
        </div>

        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 no-scrollbar">
          {featured.map((product) => (
            <Link
              key={product.id}
              href={`/item/${product.id}`}
              className="card w-[210px] shrink-0 snap-start overflow-hidden"
            >
              <ProductImage
                src={product.image}
                name={product.name}
                className="h-28 w-full"
                sizes="210px"
              />
              <div className="space-y-1.5 p-3">
                <h3 className="font-display text-[15px] leading-tight text-tram-ink">
                  {product.name}
                </h3>
                <p className="text-[11px] text-tram-ink/55">{product.shortDescription}</p>
                <p className="font-ticket text-sm font-bold text-tram-green">
                  {money(product.price)}
                </p>
                <CapacityMeter
                  remaining={remaining(product.id)}
                  capacity={product.capacity}
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-4 mb-10 rounded-2xl bg-tram-deep px-5 py-6 text-center text-tram-cream">
        <TramMark className="mx-auto h-7 w-12 text-tram-brass" />
        <p className="mt-3 font-display text-lg">Authentic Kolkata flavours.</p>
        <p className="text-xs text-tram-cream/65">Delivered with love.</p>
        <div className="mt-4 flex justify-center gap-4 text-[10px] uppercase tracking-[0.2em] text-tram-brass">
          <span>Freshly made</span>
          <span>No preservatives</span>
          <span>Small batch</span>
        </div>
        <Link
          href="/admin"
          className="mt-5 inline-block text-[10px] uppercase tracking-[0.24em] text-tram-cream/40"
        >
          Founder console →
        </Link>
      </section>
    </div>
  );
}
