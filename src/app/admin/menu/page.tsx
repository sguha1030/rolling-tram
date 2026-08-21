"use client";

import { stops } from "@/lib/data";
import { money } from "@/lib/format";
import { useTram } from "@/lib/store";

export default function MenuManager() {
  const { products, slots, updateProduct, updateSlot } = useTram();

  return (
    <div className="space-y-6">
      <section className="card overflow-hidden">
        <div className="border-b border-tram-green/10 px-4 py-3">
          <h2 className="font-display text-lg">Products & capacity</h2>
          <p className="text-[11px] text-tram-ink/50">
            Switch dishes on or off, set the batch size and watch sell-through.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-tram-green/5 text-left text-[11px] uppercase tracking-[0.14em] text-tram-ink/50">
              <tr>
                <th className="px-4 py-2.5">Product</th>
                <th className="px-4 py-2.5">Stop</th>
                <th className="px-4 py-2.5">Price</th>
                <th className="px-4 py-2.5">Capacity</th>
                <th className="px-4 py-2.5">Sold</th>
                <th className="px-4 py-2.5">Remaining</th>
                <th className="px-4 py-2.5">On the menu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tram-green/8">
              {products.map((product) => {
                const left = Math.max(0, product.capacity - product.sold);
                const stop = stops.find((s) => s.id === product.stopId);
                return (
                  <tr key={product.id} data-testid={`admin-row-${product.id}`}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-tram-ink">{product.name}</p>
                      <p className="text-[11px] text-tram-ink/50">
                        {product.shortDescription}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-tram-ink/60">{stop?.name}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-tram-ink/50">$</span>
                        <input
                          type="number"
                          step="0.25"
                          min="0"
                          value={product.price}
                          onChange={(e) =>
                            updateProduct(product.id, {
                              price: Number(e.target.value) || 0,
                            })
                          }
                          className="w-20 rounded-lg border border-tram-green/20 px-2 py-1.5 font-ticket text-xs"
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min="0"
                        value={product.capacity}
                        onChange={(e) =>
                          updateProduct(product.id, {
                            capacity: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-20 rounded-lg border border-tram-green/20 px-2 py-1.5 font-ticket text-xs"
                      />
                    </td>
                    <td className="px-4 py-3 font-ticket text-xs">{product.sold}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`chip ${
                          left === 0
                            ? "bg-tram-chilli/12 text-tram-chilli"
                            : left <= 5
                              ? "bg-tram-brass/20 text-tram-ink"
                              : "bg-tram-moss/12 text-tram-moss"
                        }`}
                      >
                        {left === 0 ? "Sold out" : `${left} left`}
                      </span>
                      {left > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateProduct(product.id, { sold: product.capacity })
                          }
                          className="ml-2 text-[11px] font-semibold text-tram-chilli"
                        >
                          Mark sold out
                        </button>
                      )}
                      {left === 0 && product.capacity > 0 && (
                        <button
                          type="button"
                          onClick={() => updateProduct(product.id, { sold: 0 })}
                          className="ml-2 text-[11px] font-semibold text-tram-moss"
                        >
                          Restock
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={product.active}
                          onChange={(e) =>
                            updateProduct(product.id, { active: e.target.checked })
                          }
                          className="h-4 w-4 accent-tram-green"
                        />
                        {product.active ? "Active" : "Hidden"}
                      </label>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-4">
          <h2 className="font-display text-lg">Delivery slots</h2>
          <p className="text-[11px] text-tram-ink/50">
            Set how many boxes each window can carry. Full windows disappear from checkout.
          </p>
          <div className="mt-3 space-y-3">
            {slots.map((slot) => (
              <div
                key={slot.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-tram-green/12 px-3 py-2.5"
              >
                <div className="min-w-[150px] flex-1">
                  <p className="text-sm font-semibold">{slot.label}</p>
                  <p className="font-ticket text-[11px] text-tram-ink/55">{slot.window}</p>
                </div>
                <label className="text-[11px] text-tram-ink/55">
                  Capacity
                  <input
                    type="number"
                    min="0"
                    value={slot.capacity}
                    onChange={(e) =>
                      updateSlot(slot.id, {
                        capacity: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="ml-2 w-16 rounded-lg border border-tram-green/20 px-2 py-1 font-ticket text-xs"
                  />
                </label>
                <label className="text-[11px] text-tram-ink/55">
                  Booked
                  <input
                    type="number"
                    min="0"
                    value={slot.booked}
                    onChange={(e) =>
                      updateSlot(slot.id, {
                        booked: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="ml-2 w-16 rounded-lg border border-tram-green/20 px-2 py-1 font-ticket text-xs"
                  />
                </label>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-4">
          <h2 className="font-display text-lg">This weekend&apos;s stops</h2>
          <p className="text-[11px] text-tram-ink/50">
            Stops with active dishes are lit on the customer route.
          </p>
          <div className="mt-3 space-y-2">
            {stops.map((stop) => {
              const stopProducts = products.filter((p) => p.stopId === stop.id);
              const activeCount = stopProducts.filter((p) => p.active).length;
              return (
                <div
                  key={stop.id}
                  className="flex items-center gap-3 rounded-xl border border-tram-green/12 px-3 py-2.5"
                >
                  <span className="font-ticket text-xs text-tram-ink/45">
                    {stop.number}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{stop.name}</p>
                    <p className="text-[11px] text-tram-ink/50">{stop.tagline}</p>
                  </div>
                  <span
                    className={`chip ${
                      activeCount > 0
                        ? "bg-tram-moss/12 text-tram-moss"
                        : "bg-tram-green/8 text-tram-ink/50"
                    }`}
                  >
                    {activeCount > 0 ? `${activeCount} live` : "Coming soon"}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      stopProducts.forEach((p) =>
                        updateProduct(p.id, { active: activeCount === 0 }),
                      )
                    }
                    disabled={stopProducts.length === 0}
                    className="text-[11px] font-semibold text-tram-moss disabled:opacity-30"
                  >
                    {activeCount > 0 ? "Close stop" : "Open stop"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="card p-4">
        <h2 className="font-display text-lg">Sell-through</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {products
            .filter((p) => p.capacity > 0)
            .map((product) => {
              const pct = Math.round((product.sold / product.capacity) * 100);
              return (
                <div key={product.id}>
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold">{product.name}</span>
                    <span className="font-ticket text-tram-ink/55">
                      {pct}% · {money(product.sold * product.price)}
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
                </div>
              );
            })}
        </div>
      </section>
    </div>
  );
}
