"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DRAFT_KEY } from "@/lib/data";
import { money } from "@/lib/format";
import { useTram } from "@/lib/store";
import type { DeliveryDetails } from "@/lib/types";

type Method = "card" | "apple" | "google";

const METHODS: { id: Method; label: string; caption: string }[] = [
  { id: "card", label: "Credit / debit card", caption: "Visa, Mastercard, Amex" },
  { id: "apple", label: "Apple Pay", caption: "One tap on this device" },
  { id: "google", label: "Google Pay", caption: "One tap on this device" },
];

export default function PaymentPage() {
  const router = useRouter();
  const { totals, cartLines, slots, placeOrder, hydrated } = useTram();
  const [details, setDetails] = useState<DeliveryDetails | null>(null);
  const [method, setMethod] = useState<Method>("card");
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", name: "" });
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (raw) setDetails(JSON.parse(raw));
    else router.replace("/delivery");
  }, [router]);

  useEffect(() => {
    if (hydrated && cartLines.length === 0 && !processing) router.replace("/cart");
  }, [hydrated, cartLines.length, processing, router]);

  const slot = slots.find((s) => s.id === details?.slotId);
  const cardValid =
    card.number.replace(/\D/g, "").length >= 15 &&
    /^\d{2}\/\d{2}$/.test(card.expiry) &&
    card.cvc.length >= 3 &&
    card.name.trim().length > 1;
  const canPay = method !== "card" || cardValid;

  const pay = () => {
    if (!details || !canPay) return;
    setProcessing(true);
    const label =
      method === "card"
        ? `Card •••• ${card.number.replace(/\D/g, "").slice(-4)}`
        : method === "apple"
          ? "Apple Pay"
          : "Google Pay";
    window.setTimeout(() => {
      const order = placeOrder(details, label);
      if (order) router.replace(`/ticket/${order.id}`);
      else setProcessing(false);
    }, 1400);
  };

  return (
    <div className="animate-fadeUp px-4 py-5 pb-40">
      <header className="mb-4">
        <p className="label">Step 2 of 2</p>
        <h1 className="font-display text-2xl text-tram-ink">Payment</h1>
        <p className="mt-1 text-xs text-tram-ink/60">
          Demo mode — no real money moves. Card details are never stored.
        </p>
      </header>

      <section className="card mb-4 p-4 text-sm">
        <div className="flex items-center justify-between text-tram-ink/70">
          <span>Delivering to</span>
          <span className="font-semibold text-tram-ink">{details?.name}</span>
        </div>
        <p className="mt-1 text-xs text-tram-ink/60">
          {details?.address} · {details?.zip}
        </p>
        {slot && (
          <p className="mt-1 font-ticket text-xs text-tram-green">
            {slot.label} · {slot.window}
          </p>
        )}
      </section>

      <div className="space-y-2">
        {METHODS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMethod(m.id)}
            data-testid={`method-${m.id}`}
            className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
              method === m.id
                ? "border-tram-brass bg-tram-brass/12"
                : "border-tram-green/15 bg-white"
            }`}
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                method === m.id ? "border-tram-green" : "border-tram-green/30"
              }`}
            >
              {method === m.id && <span className="h-2 w-2 rounded-full bg-tram-green" />}
            </span>
            <span className="flex-1">
              <span className="block text-sm font-semibold text-tram-ink">{m.label}</span>
              <span className="block text-[11px] text-tram-ink/55">{m.caption}</span>
            </span>
          </button>
        ))}
      </div>

      {method === "card" && (
        <section className="card mt-4 space-y-3 p-4">
          <input
            className="field"
            placeholder="Card number"
            inputMode="numeric"
            value={card.number}
            onChange={(e) =>
              setCard((c) => ({
                ...c,
                number: e.target.value
                  .replace(/\D/g, "")
                  .slice(0, 16)
                  .replace(/(.{4})/g, "$1 ")
                  .trim(),
              }))
            }
          />
          <div className="flex gap-3">
            <input
              className="field"
              placeholder="MM/YY"
              value={card.expiry}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 4);
                setCard((c) => ({
                  ...c,
                  expiry: v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v,
                }));
              }}
            />
            <input
              className="field"
              placeholder="CVC"
              inputMode="numeric"
              value={card.cvc}
              onChange={(e) =>
                setCard((c) => ({ ...c, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) }))
              }
            />
          </div>
          <input
            className="field"
            placeholder="Name on card"
            value={card.name}
            onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))}
          />
          <button
            type="button"
            onClick={() =>
              setCard({
                number: "4242 4242 4242 4242",
                expiry: "12/28",
                cvc: "123",
                name: details?.name || "Demo Rider",
              })
            }
            className="text-[11px] font-semibold text-tram-moss"
          >
            Fill demo card
          </button>
        </section>
      )}

      <section className="card mt-4 space-y-2 p-4 text-sm">
        <Row label="Subtotal" value={money(totals.subtotal)} />
        <Row label="Delivery" value={totals.delivery === 0 ? "Free" : money(totals.delivery)} />
        <Row label="Tax" value={money(totals.tax)} />
        <div className="dashed-rule h-px" />
        <div className="flex items-center justify-between pt-1">
          <span className="font-display text-lg">Total</span>
          <span className="font-ticket text-lg font-bold text-tram-green">
            {money(totals.total)}
          </span>
        </div>
      </section>

      <div className="fixed bottom-[68px] left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-t border-tram-green/10 bg-tram-paper/95 px-4 py-3 backdrop-blur">
        <button
          type="button"
          onClick={pay}
          disabled={!canPay || processing}
          className="btn-gold w-full"
          data-testid="pay-now"
        >
          {processing ? "Punching your ticket…" : `Pay ${money(totals.total)} · Demo`}
        </button>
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
