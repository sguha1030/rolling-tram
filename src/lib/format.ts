import type { OrderStatus } from "./types";

export const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

export const STATUS_LABELS: Record<OrderStatus, string> = {
  new: "New",
  confirmed: "Paid / Confirmed",
  preparing: "Preparing",
  ready: "Ready",
  out_for_delivery: "Out for Delivery",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const TRACK_STEPS: { status: OrderStatus; label: string; caption: string }[] = [
  { status: "confirmed", label: "Ticket Issued", caption: "Your seat is booked" },
  { status: "preparing", label: "Kitchen Station", caption: "Frying to order" },
  { status: "ready", label: "Boarding", caption: "Boxed and sealed" },
  { status: "out_for_delivery", label: "Tram En Route", caption: "On the way to you" },
  { status: "completed", label: "Delivered", caption: "Enjoy the ride" },
];

export const STATUS_TONE: Record<OrderStatus, string> = {
  new: "bg-tram-brass/20 text-tram-ink",
  confirmed: "bg-tram-green/10 text-tram-green",
  preparing: "bg-amber-100 text-amber-800",
  ready: "bg-sky-100 text-sky-800",
  out_for_delivery: "bg-indigo-100 text-indigo-800",
  completed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-rose-100 text-rose-700",
};

export const spiceLabel = (level: number) =>
  ["Mild", "Gentle heat", "Medium heat", "Fiery"][level] ?? "Mild";
