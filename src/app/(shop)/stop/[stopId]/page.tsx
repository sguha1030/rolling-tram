"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { getStop } from "@/lib/data";
import { useTram } from "@/lib/store";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";

export default function StopPage() {
  const params = useParams<{ stopId: string }>();
  const stop = getStop(params.stopId);
  const { products } = useTram();

  if (!stop) {
    return (
      <div className="px-4 py-10 text-center">
        <p className="font-display text-lg">This stop is not on the line.</p>
        <Link href="/route" className="btn-outline mt-4">
          Back to the route
        </Link>
      </div>
    );
  }

  const stopProducts = products.filter((p) => p.stopId === stop.id);

  return (
    <div className="animate-fadeUp pb-6">
      <div className="relative">
        <ProductImage src={stop.image} name={stop.name} className="h-44 w-full" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-tram-ink/85 via-tram-ink/25 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 text-tram-cream">
          <p className="font-ticket text-[10px] tracking-[0.28em] text-tram-brass">
            STOP {stop.number} — {stop.tagline.toUpperCase()}
          </p>
          <h1 className="font-display text-2xl">{stop.name}</h1>
          <p className="mt-1 text-[11px] leading-relaxed text-tram-cream/80">
            {stop.description}
          </p>
        </div>
      </div>

      <div className="space-y-4 px-4 pt-5">
        {stopProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
        {stopProducts.length === 0 && (
          <p className="py-10 text-center text-sm text-tram-ink/50">
            The kitchen at this stop is not open yet.
          </p>
        )}
      </div>
    </div>
  );
}
