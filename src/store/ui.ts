"use client";

import { create } from "zustand";

interface Toast {
  id: number;
  message: string;
}

interface UIState {
  cartOpen: boolean;
  ordersOpen: boolean;
  mobileNavOpen: boolean;
  toasts: Toast[];
  setCartOpen: (open: boolean) => void;
  setOrdersOpen: (open: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
  toast: (message: string) => void;
  dismissToast: (id: number) => void;
}

let toastId = 0;

export const useUI = create<UIState>((set) => ({
  cartOpen: false,
  ordersOpen: false,
  mobileNavOpen: false,
  toasts: [],
  setCartOpen: (cartOpen) => set({ cartOpen }),
  setOrdersOpen: (ordersOpen) => set({ ordersOpen }),
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
  toast: (message) => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts, { id, message }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 3200);
  },
  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
