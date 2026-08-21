"use client";

import Link from "next/link";
import { stopIsBoarding, stops } from "@/lib/data";
import { useTram } from "@/lib/store";
import { ProductImage } from "@/components/ProductImage";

export default function RoutePage() {
  const { products, remaining } = useTram();

  return (
    <div className="animate-fadeUp px-4 py-5">
      <header className="mb-5">
        <p className="label">The Rolling Tram Line</p>
        <h1 className="font-display text-2xl text-tram-ink">This Weekend&apos;s Route</h1>
        <p className="mt-1 text-xs text-tram-ink/60">
          Each stop is a neighbourhood of Kolkata and a different corner of its street
          food. Only lit stops are boarding this weekend.
        </p>
      </header>

      <ol className="relative space-y-4 pl-8">
        <span className="absolute bottom-4 left-[13px] top-4 w-[3px] rounded bg-tram-green/15" />
        {stops.map((stop) => {
          const active = stopIsBoarding(stop, products);
          const stopProducts = products.filter((p) => p.stopId === stop.id);
          const available = stopProducts.filter((p) => p.active && remaining(p.id) > 0);
          return (
            <li key={stop.id} className="relative">
              <span
                className={`absolute -left-8 top-6 flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                  active
                    ? "border-tram-brass bg-tram-brass"
                    : "border-tram-green/25 bg-tram-paper"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    active ? "bg-tram-green" : "bg-tram-green/25"
                  }`}
                />
              </span>

              {active ? (
                <Link
                  href={`/stop/${stop.id}`}
                  className="card block overflow-hidden"
                  data-testid={`stop-${stop.id}`}
                >
                  <div className="relative">
                    <ProductImage src={stop.image} name={stop.name} className="h-28 w-full" />
                    <div className="absolute inset-0 bg-gradient-to-t from-tram-ink/80 to-transparent" />
                    <div className="absolute bottom-2.5 left-3 text-tram-cream">
                      <p className="font-ticket text-[10px] tracking-[0.24em] text-tram-brass">
                        STOP {stop.number}
                      </p>
                      <p className="font-display text-lg leading-tight">{stop.name}</p>
                    </div>
                    <span className="chip absolute right-3 top-3 bg-tram-brass text-tram-ink">
                      Boarding
                    </span>
                  </div>
                  <div className="space-y-1.5 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-tram-moss">
                      {stop.tagline}
                    </p>
                    <p className="text-xs leading-relaxed text-tram-ink/65">
                      {stop.description}
                    </p>
                    <p className="pt-1 font-ticket text-[11px] text-tram-green">
                      {available.length} of {stopProducts.length} dishes available →
                    </p>
                  </div>
                </Link>
              ) : (
                <div className="card flex gap-3 overflow-hidden bg-white/60 p-3">
                  <ProductImage
                    src={stop.image}
                    name={stop.name}
                    className="h-[62px] w-[62px] shrink-0 rounded-lg opacity-45 grayscale"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-ticket text-[10px] tracking-[0.24em] text-tram-ink/40">
                          STOP {stop.number}
                        </p>
                        <p className="font-display text-lg leading-tight text-tram-ink/70">
                          {stop.name}
                        </p>
                        <p className="text-[11px] text-tram-ink/50">{stop.tagline}</p>
                      </div>
                      <span className="chip bg-tram-green/8 text-tram-ink/50">
                        Coming soon
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-tram-ink/45">
                      {stop.openingNote ?? "Closed for this weekend's route"}
                    </p>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
