"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { money, spiceLabel } from "@/lib/format";
import { useTram } from "@/lib/store";
import { CapacityMeter } from "@/components/CapacityMeter";
import { ProductImage } from "@/components/ProductImage";
import { VegMark } from "@/components/VegMark";

export default function ProductPage() {
  const params = useParams<{ productId: string }>();
  const router = useRouter();
  const { products, remaining, addToCart } = useTram();
  const product = products.find((p) => p.id === params.productId);

  const [quantity, setQuantity] = useState(1);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [activeImage, setActiveImage] = useState(0);

  if (!product) {
    return (
      <div className="px-4 py-10 text-center">
        <p className="font-display text-lg">Dish not found.</p>
        <Link href="/route" className="btn-outline mt-4">
          Back to the route
        </Link>
      </div>
    );
  }

  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const left = remaining(product.id);
  const soldOut = left === 0 || !product.active;
  const addOnTotal = addOnIds.reduce(
    (s, id) => s + (product.addOns.find((a) => a.id === id)?.price ?? 0),
    0,
  );
  const lineTotal = (product.price + addOnTotal) * quantity;
  const maxQty = Math.min(6, Math.max(left, 1));

  const toggleAddOn = (id: string) =>
    setAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  return (
    <div className="animate-fadeUp pb-32">
      <ProductImage
        src={gallery[activeImage]}
        name={product.name}
        className="h-64 w-full"
        priority
      />
      {gallery.length > 1 && (
        <div className="flex gap-2 px-4 py-3">
          {gallery.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActiveImage(i)}
              aria-label={`View photo ${i + 1}`}
              className={`h-14 w-14 overflow-hidden rounded-lg border-2 ${
                i === activeImage ? "border-tram-brass" : "border-transparent"
              }`}
            >
              <ProductImage src={src} name={product.name} className="h-full w-full" sizes="56px" />
            </button>
          ))}
        </div>
      )}

      <div className="space-y-5 px-4 pt-4">
        <header className="space-y-2">
          <div className="flex items-start gap-2">
            <VegMark veg={product.veg} />
            <h1 className="flex-1 font-display text-2xl leading-tight text-tram-ink">
              {product.name}
            </h1>
            <span className="font-ticket text-lg font-bold text-tram-green">
              {money(product.price)}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-tram-ink/70">{product.description}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="chip bg-tram-green/8 text-tram-green">
              {product.veg ? "Vegetarian" : "Non-veg"}
            </span>
            <span className="chip bg-tram-chilli/10 text-tram-chilli">
              {"🌶".repeat(Math.max(product.spice, 0))} {spiceLabel(product.spice)}
            </span>
            {product.badge && (
              <span className="chip bg-tram-brass/20 text-tram-ink">{product.badge}</span>
            )}
          </div>
          <CapacityMeter remaining={left} capacity={product.capacity} className="pt-1" />
        </header>

        <section className="card space-y-3 p-4">
          <div>
            <p className="label">Ingredients</p>
            <p className="mt-1 text-xs leading-relaxed text-tram-ink/70">
              {product.ingredients}
            </p>
          </div>
          <div className="dashed-rule h-px" />
          <div>
            <p className="label">Allergens</p>
            <p className="mt-1 text-xs leading-relaxed text-tram-ink/70">
              {product.allergens}
            </p>
          </div>
        </section>

        {product.addOns.length > 0 && (
          <section>
            <p className="label mb-2">Add to your box</p>
            <div className="space-y-2">
              {product.addOns.map((addOn) => {
                const checked = addOnIds.includes(addOn.id);
                return (
                  <label
                    key={addOn.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                      checked
                        ? "border-tram-brass bg-tram-brass/10"
                        : "border-tram-green/15 bg-white"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAddOn(addOn.id)}
                      className="h-4 w-4 accent-tram-green"
                    />
                    <span className="flex-1">{addOn.name}</span>
                    <span className="font-ticket text-xs font-bold text-tram-green">
                      +{money(addOn.price)}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        )}

        <section className="flex items-center justify-between">
          <p className="label">Quantity</p>
          <div className="flex items-center gap-4 rounded-full border border-tram-green/20 bg-white px-3 py-1.5">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="text-lg font-bold text-tram-green disabled:opacity-30"
              disabled={quantity <= 1}
            >
              −
            </button>
            <span className="w-6 text-center font-ticket font-bold" data-testid="qty">
              {quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              className="text-lg font-bold text-tram-green disabled:opacity-30"
              disabled={quantity >= maxQty}
            >
              +
            </button>
          </div>
        </section>
      </div>

      <div className="fixed bottom-[68px] left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-t border-tram-green/10 bg-tram-paper/95 px-4 py-3 backdrop-blur">
        <button
          type="button"
          disabled={soldOut}
          onClick={() => {
            addToCart(product.id, quantity, addOnIds);
            router.push("/cart");
          }}
          className="btn-primary w-full"
          data-testid="add-to-cart"
        >
          {soldOut ? "Sold out — next tram Sunday" : `Add to tram · ${money(lineTotal)}`}
        </button>
      </div>
    </div>
  );
}
