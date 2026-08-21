"use client";

import Link from "next/link";
import { FREE_DELIVERY_OVER } from "@/lib/data";
import { money } from "@/lib/format";
import { useTram } from "@/lib/store";
import { ProductImage } from "@/components/ProductImage";

export default function CartPage() {
  const { cartLines, totals, setLineQuantity, removeLine, remaining, hydrated } = useTram();

  if (hydrated && cartLines.length === 0) {
    return (
      <div className="animate-fadeUp px-6 py-16 text-center">
        <p className="font-display text-2xl text-tram-ink">Your tram is empty</p>
        <p className="mt-2 text-sm text-tram-ink/60">
          Pick a stop and add something hot to your box.
        </p>
        <Link href="/route" className="btn-gold mt-6">
          BOARD THE TRAM
        </Link>
      </div>
    );
  }

  const awayFromFree = Math.max(0, FREE_DELIVERY_OVER - totals.subtotal);

  return (
    <div className="animate-fadeUp px-4 py-5 pb-40">
      <header className="mb-4">
        <p className="label">Your box</p>
        <h1 className="font-display text-2xl text-tram-ink">Cart</h1>
      </header>

      <div className="space-y-3">
        {cartLines.map((line) => {
          const left = remaining(line.productId);
          return (
            <article key={line.lineId} className="card flex gap-3 p-3">
              <ProductImage
                src={line.product.image}
                name={line.product.name}
                className="h-20 w-20 shrink-0 rounded-xl"
                sizes="80px"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-[15px] leading-tight text-tram-ink">
                    {line.product.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => removeLine(line.lineId)}
                    aria-label={`Remove ${line.product.name}`}
                    className="text-xs font-semibold text-tram-chilli"
                  >
                    Remove
                  </button>
                </div>
                {line.addOnIds.length > 0 && (
                  <ul className="mt-1 space-y-0.5 text-[11px] text-tram-ink/55">
                    {line.addOnIds.map((id) => (
                      <li key={id}>
                        + {line.product.addOns.find((a) => a.id === id)?.name}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-3 rounded-full border border-tram-green/20 bg-white px-2.5 py-1">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setLineQuantity(line.lineId, line.quantity - 1)}
                      className="text-base font-bold text-tram-green"
                    >
                      −
                    </button>
                    <span className="w-5 text-center font-ticket text-sm font-bold">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setLineQuantity(line.lineId, line.quantity + 1)}
                      disabled={line.quantity >= Math.max(left, 1)}
                      className="text-base font-bold text-tram-green disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                  <span className="font-ticket text-sm font-bold text-tram-green">
                    {money(line.lineTotal)}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Link href="/route" className="mt-3 inline-block text-xs font-semibold text-tram-moss">
        + Continue shopping
      </Link>

      {awayFromFree > 0 && (
        <p className="mt-4 rounded-xl bg-tram-brass/15 px-4 py-3 text-xs text-tram-ink/70">
          Add {money(awayFromFree)} more for free delivery on this weekend&apos;s route.
        </p>
      )}

      <section className="card mt-4 space-y-2 p-4 text-sm">
        <Row label="Subtotal" value={money(totals.subtotal)} />
        <Row
          label="Delivery"
          value={totals.delivery === 0 ? "Free" : money(totals.delivery)}
        />
        <Row label="Tax" value={money(totals.tax)} />
        <div className="dashed-rule h-px" />
        <div className="flex items-center justify-between pt-1">
          <span className="font-display text-lg">Total</span>
          <span className="font-ticket text-lg font-bold text-tram-green" data-testid="cart-total">
            {money(totals.total)}
          </span>
        </div>
      </section>

      <div className="fixed bottom-[68px] left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-t border-tram-green/10 bg-tram-paper/95 px-4 py-3 backdrop-blur">
        <Link href="/delivery" className="btn-primary w-full">
          Proceed to delivery
        </Link>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-tram-ink/70">
      <span>{label}</span>
      <span className="font-ticket">{value}</span>
    </div>
  );
}
