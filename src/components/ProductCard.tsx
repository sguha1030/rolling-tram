"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { money, spiceLabel } from "@/lib/format";
import { useTram } from "@/lib/store";
import type { Product } from "@/lib/types";
import { CapacityMeter } from "./CapacityMeter";
import { ProductImage } from "./ProductImage";
import { VegMark } from "./VegMark";

export function ProductCard({ product }: { product: Product }) {
  const { remaining, addToCart } = useTram();
  const router = useRouter();
  const left = remaining(product.id);
  const soldOut = left === 0 || !product.active;

  return (
    <article className="card overflow-hidden animate-fadeUp" data-testid={`product-${product.id}`}>
      <Link href={`/item/${product.id}`} className="block">
        <div className="relative">
          <ProductImage src={product.image} name={product.name} className="h-40 w-full" />
          {product.badge && !soldOut && (
            <span className="chip absolute left-3 top-3 bg-tram-brass text-tram-ink">
              {product.badge}
            </span>
          )}
          {soldOut && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-tram-ink/70 text-tram-cream">
              <span className="font-display text-lg tracking-[0.2em]">SOLD OUT</span>
              <span className="text-[10px] uppercase tracking-[0.24em] text-tram-brass">
                Next tram: Sunday
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="space-y-2.5 p-4">
        <div className="flex items-start gap-2">
          <VegMark veg={product.veg} />
          <div className="min-w-0 flex-1">
            <Link href={`/item/${product.id}`}>
              <h3 className="font-display text-[17px] leading-tight text-tram-ink">
                {product.name}
              </h3>
            </Link>
            <p className="mt-0.5 text-xs text-tram-ink/60">{product.shortDescription}</p>
          </div>
          <span className="font-ticket text-sm font-bold text-tram-green">
            {money(product.price)}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-tram-ink/55">
          <span>{"🌶".repeat(Math.max(product.spice, 0)) || "○"}</span>
          <span>{spiceLabel(product.spice)}</span>
        </div>

        {product.active && <CapacityMeter remaining={left} capacity={product.capacity} />}

        <div className="flex gap-2 pt-1">
          <Link href={`/item/${product.id}`} className="btn-outline flex-1 px-3 py-2.5 text-xs">
            Details
          </Link>
          <button
            type="button"
            disabled={soldOut}
            onClick={() => {
              addToCart(product.id, 1, []);
              router.push("/cart");
            }}
            className="btn-primary flex-1 px-3 py-2.5 text-xs"
          >
            {soldOut ? "Sold out" : "Add to tram"}
          </button>
        </div>
      </div>
    </article>
  );
}
