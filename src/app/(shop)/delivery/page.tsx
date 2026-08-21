"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ACQUISITION_SOURCES, DRAFT_KEY, SERVICE_ZIPS } from "@/lib/data";
import { useTram } from "@/lib/store";
import type { DeliveryDetails } from "@/lib/types";

const empty: DeliveryDetails = {
  name: "",
  phone: "",
  address: "",
  zip: "",
  slotId: "",
  instructions: "",
  source: ACQUISITION_SOURCES[0],
};

export default function DeliveryPage() {
  const router = useRouter();
  const { slots, cartLines, hydrated } = useTram();
  const [form, setForm] = useState<DeliveryDetails>(empty);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (raw) setForm({ ...empty, ...JSON.parse(raw) });
  }, []);

  useEffect(() => {
    if (hydrated && cartLines.length === 0) router.replace("/cart");
  }, [hydrated, cartLines.length, router]);

  const set = (patch: Partial<DeliveryDetails>) => setForm((f) => ({ ...f, ...patch }));

  const zipServed = SERVICE_ZIPS.includes(form.zip);
  const errors = {
    name: form.name.trim().length < 2 ? "Tell us who to hand the box to." : "",
    phone:
      form.phone.replace(/\D/g, "").length < 10
        ? "A 10-digit mobile number, please."
        : "",
    address: form.address.trim().length < 6 ? "We need a street address." : "",
    zip: !form.zip
      ? "ZIP code required."
      : !zipServed
        ? "The tram does not run to this ZIP yet."
        : "",
    slotId: !form.slotId ? "Pick a delivery window." : "",
  };
  const valid = Object.values(errors).every((e) => !e);

  const submit = () => {
    setTouched(true);
    if (!valid) return;
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    router.push("/payment");
  };

  return (
    <div className="animate-fadeUp px-4 py-5 pb-40">
      <header className="mb-4">
        <p className="label">Step 1 of 2</p>
        <h1 className="font-display text-2xl text-tram-ink">Delivery & Time Slot</h1>
        <p className="mt-1 text-xs text-tram-ink/60">
          We deliver in small weekend batches to selected ZIP codes.
        </p>
      </header>

      <div className="space-y-4">
        <Field label="Name" error={touched ? errors.name : ""}>
          <input
            className="field"
            value={form.name}
            onChange={(e) => set({ name: e.target.value })}
            placeholder="Somnath Guha"
            autoComplete="name"
          />
        </Field>

        <Field label="Mobile number" error={touched ? errors.phone : ""}>
          <input
            className="field"
            value={form.phone}
            onChange={(e) => set({ phone: e.target.value })}
            placeholder="(555) 123-4567"
            inputMode="tel"
            autoComplete="tel"
          />
        </Field>

        <Field label="Delivery address" error={touched ? errors.address : ""}>
          <textarea
            className="field min-h-[76px] resize-none"
            value={form.address}
            onChange={(e) => set({ address: e.target.value })}
            placeholder="Street, apartment, city"
            autoComplete="street-address"
          />
        </Field>

        <Field label="ZIP code" error={touched ? errors.zip : ""}>
          <input
            className="field"
            value={form.zip}
            onChange={(e) => set({ zip: e.target.value.replace(/\D/g, "").slice(0, 5) })}
            placeholder="07030"
            inputMode="numeric"
          />
          <p className="mt-1.5 text-[11px] text-tram-ink/50">
            Now serving: {SERVICE_ZIPS.join(" · ")}
          </p>
        </Field>

        <div>
          <p className="label mb-2">Delivery window</p>
          <div className="space-y-2">
            {slots.map((slot) => {
              const left = slot.capacity - slot.booked;
              const full = left <= 0;
              const selected = form.slotId === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={full}
                  onClick={() => set({ slotId: slot.id })}
                  data-testid={`slot-${slot.id}`}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
                    selected
                      ? "border-tram-brass bg-tram-brass/12"
                      : "border-tram-green/15 bg-white"
                  } ${full ? "cursor-not-allowed opacity-50" : ""}`}
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                      selected ? "border-tram-green" : "border-tram-green/30"
                    }`}
                  >
                    {selected && <span className="h-2 w-2 rounded-full bg-tram-green" />}
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-semibold text-tram-ink">
                      {slot.label}
                    </span>
                    <span className="block font-ticket text-xs text-tram-ink/60">
                      {slot.window}
                    </span>
                  </span>
                  <span
                    className={`chip ${
                      full
                        ? "bg-tram-chilli/12 text-tram-chilli"
                        : left <= 3
                          ? "bg-tram-brass/20 text-tram-ink"
                          : "bg-tram-moss/12 text-tram-moss"
                    }`}
                  >
                    {full ? "Full" : `${left} left`}
                  </span>
                </button>
              );
            })}
          </div>
          {touched && errors.slotId && (
            <p className="mt-1.5 text-[11px] font-semibold text-tram-chilli">
              {errors.slotId}
            </p>
          )}
        </div>

        <Field label="Delivery instructions (optional)">
          <textarea
            className="field min-h-[60px] resize-none"
            value={form.instructions}
            onChange={(e) => set({ instructions: e.target.value })}
            placeholder="Ring the bell twice, leave at the door…"
          />
        </Field>

        <Field label="How did you hear about us?">
          <select
            className="field"
            value={form.source}
            onChange={(e) => set({ source: e.target.value })}
          >
            {ACQUISITION_SOURCES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="fixed bottom-[68px] left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-t border-tram-green/10 bg-tram-paper/95 px-4 py-3 backdrop-blur">
        <button type="button" onClick={submit} className="btn-primary w-full" data-testid="to-payment">
          Continue to payment
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="label mb-1.5">{label}</p>
      {children}
      {error && <p className="mt-1.5 text-[11px] font-semibold text-tram-chilli">{error}</p>}
    </div>
  );
}
