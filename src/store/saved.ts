"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Configuration, SavedConfig, Order } from "@/lib/types";
import { configLabel, configPrice } from "@/lib/pricing";

interface SavedState {
  configs: SavedConfig[];
  orders: Order[];
  saveConfig: (config: Configuration) => void;
  removeConfig: (id: string) => void;
  placeOrder: (items: Order["items"], total: number) => Order;
}

const SEED_ORDERS: Order[] = [
  {
    id: "AC-20481",
    placedAt: "2026-06-14",
    items: [
      { name: "Aura One · Deep Ocean · Lambskin · Studio", qty: 1, price: 599 },
      { name: "Oak Headphone Stand", qty: 1, price: 59 },
    ],
    total: 710.64,
    status: "delivered",
    eta: "Delivered Jun 19",
  },
  {
    id: "AC-20514",
    placedAt: "2026-06-27",
    items: [{ name: "Pulse Buds Pro", qty: 1, price: 189 }],
    total: 216.12,
    status: "shipped",
    eta: "Arrives Jul 3",
  },
];

export const useSaved = create<SavedState>()(
  persist(
    (set) => ({
      configs: [],
      orders: SEED_ORDERS,
      saveConfig: (config) =>
        set((s) => ({
          configs: [
            {
              id: `cfg-${Date.now()}`,
              savedAt: new Date().toISOString(),
              config,
              price: configPrice(config),
              label: configLabel(config),
            },
            ...s.configs,
          ].slice(0, 8),
        })),
      removeConfig: (id) =>
        set((s) => ({ configs: s.configs.filter((c) => c.id !== id) })),
      placeOrder: (items, total) => {
        const order: Order = {
          id: `AC-${20500 + Math.floor(Math.random() * 400)}`,
          placedAt: new Date().toISOString().slice(0, 10),
          items,
          total,
          status: "confirmed",
          eta: "Arrives in 4–6 days",
        };
        set((s) => ({ orders: [order, ...s.orders] }));
        return order;
      },
    }),
    { name: "cc-saved" },
  ),
);
