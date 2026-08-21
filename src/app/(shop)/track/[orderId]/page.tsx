"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { BRAND } from "@/lib/data";
import { TRACK_STEPS, money } from "@/lib/format";
import { useTram } from "@/lib/store";
import { TramMark } from "@/components/TramMark";

export default function TrackPage() {
  const params = useParams<{ orderId: string }>();
  const { getOrder, setOrderStatus, hydrated } = useTram();
  const order = getOrder(params.orderId);

  if (!hydrated) return <div className="px-4 py-16 text-center text-sm">Loading…</div>;

  if (!order) {
    return (
      <div className="px-6 py-16 text-center">
        <p className="font-display text-xl">We can&apos;t find that tram.</p>
        <Link href="/track" className="btn-outline mt-5">
          See all my orders
        </Link>
      </div>
    );
  }

  const currentIndex = TRACK_STEPS.findIndex((s) => s.status === order.status);
  const stepIndex = order.status === "new" ? 0 : Math.max(currentIndex, 0);
  const cancelled = order.status === "cancelled";
  const nextStep = TRACK_STEPS[stepIndex + 1];

  return (
    <div className="animate-fadeUp px-4 py-5 pb-10">
      <header className="mb-5">
        <p className="label">Ticket {order.id}</p>
        <h1 className="font-display text-2xl text-tram-ink">Track My Tram</h1>
        <p className="mt-1 text-xs text-tram-ink/60">
          {order.slotLabel} · {order.slotWindow} · to {order.customer.zip}
        </p>
      </header>

      {cancelled ? (
        <div className="card border-tram-chilli/30 bg-tram-chilli/5 p-5 text-center">
          <p className="font-display text-lg text-tram-chilli">This ride was cancelled</p>
          <p className="mt-1 text-xs text-tram-ink/60">
            Your refund is on its way back to {order.paymentMethod}.
          </p>
        </div>
      ) : (
        <ol className="relative space-y-5 pl-9" data-testid="track-rail">
          <span className="absolute bottom-3 left-[13px] top-3 w-[3px] rounded bg-tram-green/12" />
          <span
            className="absolute left-[13px] top-3 w-[3px] rounded bg-tram-brass transition-all duration-700"
            style={{ height: `${(stepIndex / (TRACK_STEPS.length - 1)) * 100 * 0.86}%` }}
          />
          {TRACK_STEPS.map((step, i) => {
            const done = i <= stepIndex;
            const current = i === stepIndex;
            return (
              <li key={step.status} className="relative">
                <span
                  className={`absolute -left-9 top-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                    done ? "border-tram-brass bg-tram-brass" : "border-tram-green/20 bg-tram-paper"
                  }`}
                >
                  {current ? (
                    <TramMark className="h-3 w-4 text-tram-green" />
                  ) : (
                    <span
                      className={`h-2 w-2 rounded-full ${
                        done ? "bg-tram-green" : "bg-tram-green/20"
                      }`}
                    />
                  )}
                </span>
                <p
                  className={`font-display text-[17px] leading-tight ${
                    done ? "text-tram-ink" : "text-tram-ink/40"
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-[11px] text-tram-ink/50">{step.caption}</p>
                {current && (
                  <span className="chip mt-1.5 bg-tram-brass/20 text-tram-ink">Now</span>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <section className="card mt-6 space-y-2 p-4">
        <p className="label">Your order</p>
        {order.lines.map((line) => (
          <div key={line.name} className="flex justify-between text-sm text-tram-ink/75">
            <span>
              {line.quantity} × {line.name}
            </span>
            <span className="font-ticket">{money(line.lineTotal)}</span>
          </div>
        ))}
        <div className="dashed-rule h-px" />
        <div className="flex justify-between pt-1 text-sm font-bold">
          <span>Total</span>
          <span className="font-ticket text-tram-green">{money(order.total)}</span>
        </div>
      </section>

      <div className="mt-4 space-y-2.5">
        <a
          href={`https://wa.me/${BRAND.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
            `Hi! Checking on my Rolling Tram order ${order.id}`,
          )}`}
          target="_blank"
          rel="noreferrer"
          className="btn-outline w-full"
        >
          Message us on WhatsApp
        </a>
        <Link href={`/ticket/${order.id}`} className="btn-outline w-full">
          View my tram ticket
        </Link>
      </div>

      {!cancelled && nextStep && (
        <button
          type="button"
          onClick={() => setOrderStatus(order.id, nextStep.status)}
          data-testid="advance-status"
          className="mt-6 w-full rounded-xl border border-dashed border-tram-green/30 py-3 text-[11px] uppercase tracking-[0.2em] text-tram-ink/50"
        >
          Demo: advance to {nextStep.label}
        </button>
      )}
    </div>
  );
}
