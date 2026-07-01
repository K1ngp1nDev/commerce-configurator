"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine, Configuration } from "@/lib/types";
import { getProduct, FREE_SHIPPING_THRESHOLD, TAX_RATE, FLAT_SHIPPING } from "@/lib/catalog";
import { configLabel, configPrice } from "@/lib/pricing";

interface CartState {
  lines: CartLine[];
  addProduct: (productId: string) => void;
  addConfiguration: (config: Configuration) => void;
  updateQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
}

function configKey(config: Configuration): string {
  return [
    config.productId,
    config.finishId,
    config.materialId,
    config.variantId,
    [...config.addonIds].sort().join("+"),
  ].join("|");
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      addProduct: (productId) =>
        set((state) => {
          const product = getProduct(productId);
          if (!product) return state;
          const key = productId;
          const existing = state.lines.find((l) => l.key === key);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.key === key ? { ...l, qty: l.qty + 1 } : l,
              ),
            };
          }
          return {
            lines: [
              ...state.lines,
              { key, productId, qty: 1, unitPrice: product.basePrice, label: "" },
            ],
          };
        }),
      addConfiguration: (config) =>
        set((state) => {
          const key = configKey(config);
          const existing = state.lines.find((l) => l.key === key);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.key === key ? { ...l, qty: l.qty + 1 } : l,
              ),
            };
          }
          return {
            lines: [
              ...state.lines,
              {
                key,
                productId: config.productId,
                qty: 1,
                config,
                unitPrice: configPrice(config),
                label: configLabel(config),
              },
            ],
          };
        }),
      updateQty: (key, qty) =>
        set((state) => ({
          lines:
            qty <= 0
              ? state.lines.filter((l) => l.key !== key)
              : state.lines.map((l) => (l.key === key ? { ...l, qty } : l)),
        })),
      remove: (key) =>
        set((state) => ({ lines: state.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "cc-cart" },
  ),
);

export function cartTotals(lines: CartLine[]) {
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
  const tax = subtotal * TAX_RATE;
  return {
    subtotal,
    shipping,
    tax,
    total: subtotal + shipping + tax,
    freeShippingProgress: Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD),
    freeShippingRemaining: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
  };
}

export function cartCount(lines: CartLine[]) {
  return lines.reduce((sum, l) => sum + l.qty, 0);
}
