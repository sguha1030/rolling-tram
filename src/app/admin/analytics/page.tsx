"use client";

import { useMemo } from "react";
import { money } from "@/lib/format";
import { useTram } from "@/lib/store";

export default function AnalyticsPage() {
  const { orders, products } = useTram();

  const stats = useMemo(() => {
    const live = orders.filter((o) => o.status !== "cancelled");
    const customers = new Map<string, number>();
    live.forEach((o) =>
      customers.set(o.customer.name, (customers.get(o.customer.name) ?? 0) + 1),
    );
    const repeat = Array.from(customers.values()).filter((n) => n > 1).length;
    const revenue = live.reduce((s, o) => s + o.total, 0);

    const bySource = new Map<string, number>();
    live.forEach((o) => bySource.set(o.customer.source, (bySource.get(o.customer.source) ?? 0) + 1));

    const byZip = new Map<string, number>();
    live.forEach((o) => byZip.set(o.customer.zip, (byZip.get(o.customer.zip) ?? 0) + 1));

    const byProduct = new Map<string, number>();
    live.forEach((o) =>
      o.lines.forEach((l) => byProduct.set(l.name, (byProduct.get(l.name) ?? 0) + l.quantity)),
    );

    const capacity = products.reduce((s, p) => s + p.capacity, 0);
    const sold = products.reduce((s, p) => s + p.sold, 0);

    return {
      uniqueCustomers: customers.size,
      repeatPct: customers.size ? Math.round((repeat / customers.size) * 100) : 0,
      revenue,
      aov: live.length ? revenue / live.length : 0,
      ordersThisWeekend: live.length,
      cancelled: orders.length - live.length,
      utilisation: capacity ? Math.round((sold / capacity) * 100) : 0,
      soldOutCount: products.filter((p) => p.capacity > 0 && p.sold >= p.capacity).length,
      bySource: Array.from(bySource.entries()).sort((a, b) => b[1] - a[1]),
      byZip: Array.from(byZip.entries()).sort((a, b) => b[1] - a[1]),
      byProduct: Array.from(byProduct.entries()).sort((a, b) => b[1] - a[1]),
    };
  }, [orders, products]);

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label="Unique customers" value={String(stats.uniqueCustomers)} />
        <Kpi label="Repeat rate" value={`${stats.repeatPct}%`} />
        <Kpi label="Orders / weekend" value={String(stats.ordersThisWeekend)} />
        <Kpi label="Revenue / weekend" value={money(stats.revenue)} />
        <Kpi label="Avg order value" value={money(stats.aov)} />
        <Kpi label="Capacity used" value={`${stats.utilisation}%`} />
        <Kpi label="Sold-out dishes" value={String(stats.soldOutCount)} />
        <Kpi label="Cancelled orders" value={String(stats.cancelled)} />
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        <Breakdown
          title="Most popular dishes (all orders)"
          rows={stats.byProduct}
          unit="sold"
        />
        <Breakdown title="Acquisition source" rows={stats.bySource} unit="orders" />
        <Breakdown title="Delivery ZIP codes" rows={stats.byZip} unit="orders" />
      </div>

      <section className="card p-4">
        <h2 className="font-display text-lg">Current batch sell-through</h2>
        <p className="text-[11px] text-tram-ink/50">
          Against today&apos;s batch size — restocking a dish starts a fresh batch.
        </p>
        <div className="mt-3 space-y-3">
          {products
            .filter((p) => p.capacity > 0)
            .map((p) => {
              const pct = Math.round((p.sold / p.capacity) * 100);
              return (
                <div key={p.id}>
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold">{p.name}</span>
                    <span className="font-ticket text-tram-ink/55">
                      {p.sold}/{p.capacity} · {pct}%
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-tram-green/10">
                    <div
                      className="h-full rounded-full bg-tram-moss"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </section>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="label">{label}</p>
      <p className="mt-1 font-display text-2xl text-tram-ink">{value}</p>
    </div>
  );
}

function Breakdown({
  title,
  rows,
  unit,
}: {
  title: string;
  rows: [string, number][];
  unit: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section className="card p-4">
      <h2 className="font-display text-lg">{title}</h2>
      <div className="mt-3 space-y-2.5">
        {rows.map(([name, count]) => (
          <div key={name}>
            <div className="flex justify-between text-xs">
              <span className="text-tram-ink/75">{name}</span>
              <span className="font-ticket text-tram-ink/55">
                {count} {unit}
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-tram-green/10">
              <div
                className="h-full rounded-full bg-tram-brass"
                style={{ width: `${(count / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-xs text-tram-ink/45">No data yet.</p>}
      </div>
    </section>
  );
}
