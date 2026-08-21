"use client";

import Link from "next/link";
import { STATUS_LABELS, STATUS_TONE, money } from "@/lib/format";
import { useTram } from "@/lib/store";

export default function TrackListPage() {
  const { orders } = useTram();

  return (
    <div className="animate-fadeUp px-4 py-5">
      <header className="mb-4">
        <p className="label">Recent rides</p>
        <h1 className="font-display text-2xl text-tram-ink">My Trams</h1>
      </header>

      <div className="space-y-3">
        {orders.map((order) => (
          <Link key={order.id} href={`/track/${order.id}`} className="card block p-4">
            <div className="flex items-center justify-between">
              <span className="font-ticket text-sm font-bold text-tram-green">
                {order.id}
              </span>
              <span className={`chip ${STATUS_TONE[order.status]}`}>
                {STATUS_LABELS[order.status]}
              </span>
            </div>
            <p className="mt-1 text-sm text-tram-ink/75">
              {order.lines.map((l) => `${l.quantity} × ${l.name}`).join(", ")}
            </p>
            <p className="mt-1 text-[11px] text-tram-ink/50">
              {order.slotLabel} · {order.slotWindow} · {money(order.total)}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
