"use client";

import { useMemo } from "react";
import { STATUS_LABELS, STATUS_TONE, money } from "@/lib/format";
import { useTram } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

const STATUS_FLOW: OrderStatus[] = [
  "new",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "completed",
  "cancelled",
];

export default function AdminDashboard() {
  const { orders, slots, setOrderStatus } = useTram();

  const live = useMemo(() => orders.filter((o) => o.status !== "cancelled"), [orders]);
  const revenue = live.reduce((s, o) => s + o.total, 0);
  const aov = live.length ? revenue / live.length : 0;
  const today = orders.filter(
    (o) => new Date(o.createdAt).toDateString() === new Date().toDateString(),
  );

  const prep = useMemo(() => {
    const map = new Map<string, number>();
    live.forEach((o) =>
      o.lines.forEach((l) => map.set(l.name, (map.get(l.name) ?? 0) + l.quantity)),
    );
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [live]);

  const byStatus = STATUS_FLOW.map((status) => ({
    status,
    count: orders.filter((o) => o.status === status).length,
  })).filter((s) => s.count > 0);

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label="Total orders" value={String(live.length)} caption="this weekend" />
        <Kpi label="Today" value={String(today.length)} caption="orders received" />
        <Kpi label="Revenue" value={money(revenue)} caption="paid + pending" />
        <Kpi label="Avg order value" value={money(aov)} caption="per ticket" />
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card p-4">
          <h2 className="font-display text-lg">Orders by delivery slot</h2>
          <div className="mt-3 space-y-3">
            {slots.map((slot) => {
              const count = live.filter((o) => o.customer.slotId === slot.id).length;
              const pct = Math.round((slot.booked / slot.capacity) * 100);
              return (
                <div key={slot.id}>
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-tram-ink">
                      {slot.label} · {slot.window}
                    </span>
                    <span className="font-ticket text-tram-ink/60">
                      {slot.booked}/{slot.capacity}
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-tram-green/10">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 100 ? "bg-tram-chilli" : pct > 75 ? "bg-tram-brass" : "bg-tram-moss"
                      }`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                  <p className="mt-0.5 text-[11px] text-tram-ink/45">
                    {count} order{count === 1 ? "" : "s"} in this window
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card p-4">
          <h2 className="font-display text-lg">Orders by status</h2>
          <div className="mt-3 space-y-2">
            {byStatus.map((s) => (
              <div key={s.status} className="flex items-center justify-between">
                <span className={`chip ${STATUS_TONE[s.status]}`}>
                  {STATUS_LABELS[s.status]}
                </span>
                <span className="font-ticket text-sm font-bold">{s.count}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-4">
          <h2 className="font-display text-lg">Kitchen prep list</h2>
          <p className="text-[11px] text-tram-ink/50">Quantities to cook this weekend</p>
          <div className="mt-3 space-y-2">
            {prep.map(([name, qty]) => (
              <div key={name} className="flex items-center justify-between text-sm">
                <span className="text-tram-ink/75">{name}</span>
                <span className="font-ticket font-bold text-tram-green">× {qty}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="card overflow-hidden">
        <h2 className="border-b border-tram-green/10 px-4 py-3 font-display text-lg">
          All orders
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-tram-green/5 text-left text-[11px] uppercase tracking-[0.14em] text-tram-ink/50">
              <tr>
                <th className="px-4 py-2.5">Ticket</th>
                <th className="px-4 py-2.5">Customer</th>
                <th className="px-4 py-2.5">Items</th>
                <th className="px-4 py-2.5">Slot</th>
                <th className="px-4 py-2.5">Total</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tram-green/8">
              {orders.map((order) => (
                <tr key={order.id} className="align-top">
                  <td className="px-4 py-3 font-ticket text-xs font-bold text-tram-green">
                    {order.id}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{order.customer.name}</p>
                    <p className="text-[11px] text-tram-ink/50">
                      {order.customer.zip} · {order.customer.source}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-tram-ink/70">
                    {order.lines.map((l) => `${l.quantity}× ${l.name}`).join(", ")}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {order.slotLabel}
                    <span className="block font-ticket text-[11px] text-tram-ink/50">
                      {order.slotWindow}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-ticket text-xs">{money(order.total)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        setOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="rounded-lg border border-tram-green/20 bg-white px-2 py-1.5 text-xs"
                    >
                      {STATUS_FLOW.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Kpi({
  label,
  value,
  caption,
}: {
  label: string;
  value: string;
  caption: string;
}) {
  return (
    <div className="card p-4">
      <p className="label">{label}</p>
      <p className="mt-1 font-display text-2xl text-tram-ink">{value}</p>
      <p className="text-[11px] text-tram-ink/45">{caption}</p>
    </div>
  );
}
