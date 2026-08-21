# The Rolling Tram — Ordering App Mockup

Clickable, mobile-first mockup for **The Rolling Tram**, a weekend Indian street-food cloud kitchen.
The whole experience is framed as boarding a Kolkata tram: the menu is a *route*, cuisines are *stops*,
and every order produces a digital *Tram Ticket*.

No backend — all data is seeded mock data held in React context and persisted to `localStorage`,
so the flow is fully clickable and resets with one button in the founder console.

## Stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run lint
npm run build
```

## Screens

Customer

| Route | Screen |
| --- | --- |
| `/` | Home — brand hero, active route, featured food, **BOARD THE TRAM** |
| `/route` | Tram Route — five stops, active and coming soon |
| `/stop/[stopId]` | Tram Stop — menu for that stop |
| `/item/[productId]` | Food detail — gallery, ingredients, allergens, add-ons |
| `/cart` | Cart — quantities, add-ons, totals |
| `/delivery` | Delivery details, ZIP check, weekend time slots |
| `/payment` | Mock payment (card / Apple Pay / Google Pay) |
| `/ticket/[orderId]` | Tram Ticket with barcode |
| `/track`, `/track/[orderId]` | Ticket Issued → Kitchen Station → Boarding → Tram En Route → Delivered |

Founder console

| Route | Screen |
| --- | --- |
| `/admin` | Weekend orders, slot utilisation, kitchen prep list, status control |
| `/admin/menu` | Price, capacity, sold-out/restock, stop open/close |
| `/admin/analytics` | Repeat rate, popularity, acquisition source, ZIP spread |

## Notes

- Payments, WhatsApp links and delivery tracking are simulated; no money moves and no messages are sent.
- Product photography for dishes not yet shot is AI-generated placeholder imagery.
- Demo helpers: "Fill demo card" on payment, "Advance status" on tracking, "Reset demo" in the admin header.
