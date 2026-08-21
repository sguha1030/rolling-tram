"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DELIVERY_FEE,
  FREE_DELIVERY_OVER,
  TAX_RATE,
  deliverySlots as seedSlots,
  products as seedProducts,
  seedOrders,
} from "./data";
import type {
  CartLine,
  DeliveryDetails,
  DeliverySlot,
  Order,
  OrderLine,
  OrderStatus,
  Product,
} from "./types";

const STORAGE_KEY = "rolling-tram-state-v1";

interface PersistedState {
  products: Product[];
  slots: DeliverySlot[];
  cart: CartLine[];
  orders: Order[];
  lastOrderId: string | null;
}

interface TramContextValue extends PersistedState {
  hydrated: boolean;
  remaining: (productId: string) => number;
  addToCart: (productId: string, quantity: number, addOnIds: string[]) => void;
  setLineQuantity: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartLines: (CartLine & { product: Product; unitPrice: number; lineTotal: number })[];
  totals: { subtotal: number; delivery: number; tax: number; total: number };
  placeOrder: (details: DeliveryDetails, paymentMethod: string) => Order | null;
  getOrder: (id: string) => Order | undefined;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  updateSlot: (id: string, patch: Partial<DeliverySlot>) => void;
  resetDemo: () => void;
}

const initialState: PersistedState = {
  products: seedProducts,
  slots: seedSlots,
  cart: [],
  orders: seedOrders,
  lastOrderId: null,
};

const TramContext = createContext<TramContextValue | null>(null);

const round = (n: number) => Math.round(n * 100) / 100;

export function TramProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        setState({ ...initialState, ...parsed });
      }
    } catch {
      // ignore corrupt storage, fall back to seed data
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const productById = useCallback(
    (id: string) => state.products.find((p) => p.id === id),
    [state.products],
  );

  const remaining = useCallback(
    (productId: string) => {
      const product = productById(productId);
      if (!product) return 0;
      return Math.max(0, product.capacity - product.sold);
    },
    [productById],
  );

  const unitPriceFor = useCallback(
    (product: Product, addOnIds: string[]) =>
      round(
        product.price +
          addOnIds.reduce(
            (sum, id) => sum + (product.addOns.find((a) => a.id === id)?.price ?? 0),
            0,
          ),
      ),
    [],
  );

  const cartLines = useMemo(
    () =>
      state.cart.flatMap((line) => {
        const product = productById(line.productId);
        if (!product) return [];
        const unitPrice = unitPriceFor(product, line.addOnIds);
        return [
          {
            ...line,
            product,
            unitPrice,
            lineTotal: round(unitPrice * line.quantity),
          },
        ];
      }),
    [state.cart, productById, unitPriceFor],
  );

  const totals = useMemo(() => {
    const subtotal = round(cartLines.reduce((s, l) => s + l.lineTotal, 0));
    const delivery =
      subtotal === 0 || subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
    const tax = round(subtotal * TAX_RATE);
    return { subtotal, delivery, tax, total: round(subtotal + delivery + tax) };
  }, [cartLines]);

  const addToCart = useCallback(
    (productId: string, quantity: number, addOnIds: string[]) => {
      setState((prev) => {
        const key = [...addOnIds].sort().join("|");
        const existing = prev.cart.find(
          (l) => l.productId === productId && [...l.addOnIds].sort().join("|") === key,
        );
        if (existing) {
          return {
            ...prev,
            cart: prev.cart.map((l) =>
              l.lineId === existing.lineId
                ? { ...l, quantity: l.quantity + quantity }
                : l,
            ),
          };
        }
        return {
          ...prev,
          cart: [
            ...prev.cart,
            {
              lineId: `${productId}-${Date.now()}`,
              productId,
              quantity,
              addOnIds,
            },
          ],
        };
      });
    },
    [],
  );

  const setLineQuantity = useCallback((lineId: string, quantity: number) => {
    setState((prev) => ({
      ...prev,
      cart:
        quantity <= 0
          ? prev.cart.filter((l) => l.lineId !== lineId)
          : prev.cart.map((l) => (l.lineId === lineId ? { ...l, quantity } : l)),
    }));
  }, []);

  const removeLine = useCallback(
    (lineId: string) =>
      setState((prev) => ({
        ...prev,
        cart: prev.cart.filter((l) => l.lineId !== lineId),
      })),
    [],
  );

  const clearCart = useCallback(
    () => setState((prev) => ({ ...prev, cart: [] })),
    [],
  );

  const placeOrder = useCallback(
    (details: DeliveryDetails, paymentMethod: string) => {
      let created: Order | null = null;
      setState((prev) => {
        const lines: OrderLine[] = prev.cart.flatMap((line) => {
          const product = prev.products.find((p) => p.id === line.productId);
          if (!product) return [];
          const addOns = line.addOnIds.flatMap(
            (id) => product.addOns.filter((a) => a.id === id) ?? [],
          );
          const unitPrice = round(
            product.price + addOns.reduce((s, a) => s + a.price, 0),
          );
          return [
            {
              productId: product.id,
              name: product.name,
              quantity: line.quantity,
              addOns,
              unitPrice,
              lineTotal: round(unitPrice * line.quantity),
            },
          ];
        });
        if (lines.length === 0) return prev;

        const subtotal = round(lines.reduce((s, l) => s + l.lineTotal, 0));
        const delivery = subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
        const tax = round(subtotal * TAX_RATE);
        const slot = prev.slots.find((s) => s.id === details.slotId);
        const firstProduct = prev.products.find((p) => p.id === lines[0].productId);
        const highest = prev.orders.reduce((max, o) => {
          const parsed = Number(o.id.replace("TRT-", ""));
          return Number.isFinite(parsed) && parsed > max ? parsed : max;
        }, 0);
        const nextNumber = highest + 1;

        const order: Order = {
          id: `TRT-${String(nextNumber).padStart(4, "0")}`,
          createdAt: new Date().toISOString(),
          lines,
          subtotal,
          delivery,
          tax,
          total: round(subtotal + delivery + tax),
          customer: details,
          slotLabel: slot?.label ?? "",
          slotWindow: slot?.window ?? "",
          destination:
            firstProduct?.stopId === "shyambazar" ? "Shyambazar" : "Park Street",
          status: "confirmed",
          paymentMethod,
        };
        created = order;

        return {
          ...prev,
          cart: [],
          orders: [order, ...prev.orders],
          lastOrderId: order.id,
          products: prev.products.map((p) => {
            const ordered = lines
              .filter((l) => l.productId === p.id)
              .reduce((s, l) => s + l.quantity, 0);
            return ordered ? { ...p, sold: Math.min(p.capacity, p.sold + ordered) } : p;
          }),
          slots: prev.slots.map((s) =>
            s.id === details.slotId
              ? { ...s, booked: Math.min(s.capacity, s.booked + 1) }
              : s,
          ),
        };
      });
      return created;
    },
    [],
  );

  const getOrder = useCallback(
    (id: string) => state.orders.find((o) => o.id === id),
    [state.orders],
  );

  const setOrderStatus = useCallback((id: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    }));
  }, []);

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const updateSlot = useCallback((id: string, patch: Partial<DeliverySlot>) => {
    setState((prev) => ({
      ...prev,
      slots: prev.slots.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const resetDemo = useCallback(() => setState(initialState), []);

  const value: TramContextValue = {
    ...state,
    hydrated,
    remaining,
    addToCart,
    setLineQuantity,
    removeLine,
    clearCart,
    cartCount: state.cart.reduce((s, l) => s + l.quantity, 0),
    cartLines,
    totals,
    placeOrder,
    getOrder,
    setOrderStatus,
    updateProduct,
    updateSlot,
    resetDemo,
  };

  return <TramContext.Provider value={value}>{children}</TramContext.Provider>;
}

export function useTram() {
  const ctx = useContext(TramContext);
  if (!ctx) throw new Error("useTram must be used inside TramProvider");
  return ctx;
}
