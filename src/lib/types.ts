export type StopStatus = "active" | "coming_soon";

export interface TramStop {
  id: string;
  number: string;
  name: string;
  tagline: string;
  description: string;
  status: StopStatus;
  image: string;
  openingNote?: string;
}

export interface AddOn {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  stopId: string;
  name: string;
  shortDescription: string;
  description: string;
  ingredients: string;
  allergens: string;
  price: number;
  veg: boolean;
  spice: 0 | 1 | 2 | 3;
  image: string;
  gallery?: string[];
  capacity: number;
  sold: number;
  active: boolean;
  addOns: AddOn[];
  badge?: string;
}

export interface DeliverySlot {
  id: string;
  date: string; // ISO date
  label: string; // e.g. "Saturday, Nov 15"
  window: string; // e.g. "5:30 – 6:00 PM"
  capacity: number;
  booked: number;
}

export interface CartLine {
  lineId: string;
  productId: string;
  quantity: number;
  addOnIds: string[];
  note?: string;
}

export interface DeliveryDetails {
  name: string;
  phone: string;
  address: string;
  zip: string;
  slotId: string;
  instructions: string;
  source: string;
}

export type OrderStatus =
  | "new"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "completed"
  | "cancelled";

export interface OrderLine {
  productId: string;
  name: string;
  quantity: number;
  addOns: AddOn[];
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string; // TRT-0047
  createdAt: string;
  lines: OrderLine[];
  subtotal: number;
  delivery: number;
  tax: number;
  total: number;
  customer: DeliveryDetails;
  slotLabel: string;
  slotWindow: string;
  destination: string;
  status: OrderStatus;
  paymentMethod: string;
  repeatCustomer?: boolean;
}
