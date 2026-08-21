"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { money } from "@/lib/format";
import { useTram } from "@/lib/store";
import { Barcode } from "@/components/Barcode";
import { TramMark } from "@/components/TramMark";

export default function TicketPage() {
  const params = useParams<{ orderId: string }>();
  const { getOrder, hydrated } = useTram();
  const order = getOrder(params.orderId);
  const [copied, setCopied] = useState(false);

  if (!hydrated) return <div className="px-4 py-16 text-center text-sm">Loading…</div>;

  if (!order) {
    return (
      <div className="px-6 py-16 text-center">
        <p className="font-display text-xl">No ticket with that number.</p>
        <Link href="/" className="btn-outline mt-5">
          Back to the depot
        </Link>
      </div>
    );
  }

  const share = async () => {
    const text = `My Rolling Tram ticket ${order.id} — ${order.destination}, ${order.slotLabel} ${order.slotWindow}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "The Rolling Tram", text });
        return;
      } catch {
        // user dismissed the share sheet
      }
    }
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="animate-fadeUp px-4 py-6 pb-10">
      <div className="mb-4 text-center">
        <p className="label text-tram-brass">Payment received</p>
        <h1 className="font-display text-2xl text-tram-ink">Your Tram Ticket</h1>
      </div>

      <article
        data-testid="tram-ticket"
        className="ticket-edge overflow-hidden rounded-2xl bg-tram-green text-tram-cream shadow-lift"
      >
        <div className="flex items-center justify-between border-b border-dashed border-tram-brass/40 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <TramMark className="h-7 w-11 text-tram-brass" />
            <div className="leading-tight">
              <p className="font-display text-[15px] tracking-wide">THE ROLLING TRAM</p>
              <p className="text-[9px] uppercase tracking-[0.28em] text-tram-brass">
                Indian Street Kitchen
              </p>
            </div>
          </div>
          <span className="chip bg-tram-brass text-tram-ink">{order.status === "cancelled" ? "Cancelled" : "Confirmed"}</span>
        </div>

        <div className="grid grid-cols-2 gap-4 px-5 py-4">
          <Cell label="Ticket" value={order.id} mono />
          <Cell label="Destination" value={order.destination} />
          <Cell label="Delivery" value={`${order.slotLabel}`} />
          <Cell label="Window" value={order.slotWindow} mono />
        </div>

        <div className="mx-5 border-t border-dashed border-tram-brass/40" />

        <div className="space-y-1.5 px-5 py-4">
          <p className="text-[10px] uppercase tracking-[0.24em] text-tram-brass">Onboard</p>
          {order.lines.map((line) => (
            <div key={line.productId + line.name} className="flex justify-between text-sm">
              <span className="text-tram-cream/90">
                {line.quantity} × {line.name}
                {line.addOns.length > 0 && (
                  <span className="block text-[11px] text-tram-cream/55">
                    {line.addOns.map((a) => a.name).join(", ")}
                  </span>
                )}
              </span>
              <span className="font-ticket text-tram-cream/80">{money(line.lineTotal)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-tram-brass/25 pt-2 text-sm font-bold">
            <span>Total paid</span>
            <span className="font-ticket text-tram-brass">{money(order.total)}</span>
          </div>
          <p className="pt-1 text-[11px] text-tram-cream/55">{order.paymentMethod}</p>
        </div>

        <div className="bg-tram-cream px-5 py-4 text-tram-ink">
          <Barcode value={order.id} className="h-8 w-full text-tram-ink" />
          <p className="mt-1.5 text-center font-ticket text-[11px] tracking-[0.3em]">
            {order.id}
          </p>
        </div>
      </article>

      <div className="mt-5 space-y-2.5">
        <Link href={`/track/${order.id}`} className="btn-gold w-full tracking-[0.12em]">
          TRACK MY TRAM
        </Link>
        <button type="button" onClick={share} className="btn-outline w-full">
          {copied ? "Ticket copied!" : "Share this ticket"}
        </button>
        <Link href="/route" className="btn-outline w-full">
          Order something else
        </Link>
      </div>

      <p className="mt-5 text-center text-[11px] leading-relaxed text-tram-ink/55">
        We&apos;ll send updates on WhatsApp to {order.customer.phone}. Show this ticket
        at the door for a smoother handover.
      </p>
    </div>
  );
}

function Cell({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.22em] text-tram-brass">{label}</p>
      <p className={`text-sm ${mono ? "font-ticket" : "font-display text-[15px]"}`}>{value}</p>
    </div>
  );
}
