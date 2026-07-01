"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import { Modal } from "@/components/modal";
import { useUI } from "@/store/ui";
import { useSaved } from "@/store/saved";
import { formatPrice } from "@/lib/catalog";
import type { OrderStep } from "@/lib/types";

const STEPS: { id: OrderStep; label: string }[] = [
  { id: "confirmed", label: "Confirmed" },
  { id: "assembly", label: "Assembly" },
  { id: "shipped", label: "Shipped" },
  { id: "delivered", label: "Delivered" },
];

export function OrdersModal() {
  const { ordersOpen, setOrdersOpen } = useUI();
  const orders = useSaved((s) => s.orders);

  return (
    <Modal open={ordersOpen} onClose={() => setOrdersOpen(false)} title="Your orders" wide>
      <p className="mb-4 rounded-xl bg-surface-2 px-3 py-2 text-xs text-muted">
        Synthetic order history for demo purposes — orders placed through the mock
        checkout appear here too.
      </p>
      <div className="space-y-4">
        {orders.map((order, idx) => {
          const stepIndex = STEPS.findIndex((s) => s.id === order.status);
          return (
            <motion.article
              key={order.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="rounded-2xl border border-line bg-bg p-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">Order {order.id}</p>
                  <p className="text-xs text-muted">Placed {order.placedAt}</p>
                </div>
                <p className="text-sm font-semibold">{formatPrice(order.total)}</p>
              </div>

              <ul className="mt-3 space-y-1 text-sm text-muted">
                {order.items.map((item) => (
                  <li key={item.name} className="flex justify-between gap-4">
                    <span className="min-w-0 truncate">
                      {item.qty} × {item.name}
                    </span>
                    <span className="shrink-0">{formatPrice(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4">
                <div className="flex items-center">
                  {STEPS.map((step, i) => (
                    <div key={step.id} className={clsx("flex items-center", i > 0 && "flex-1")}>
                      {i > 0 && (
                        <div className="relative mx-1 h-0.5 flex-1 overflow-hidden rounded bg-line">
                          <motion.div
                            className="absolute inset-y-0 left-0 bg-accent"
                            initial={{ width: 0 }}
                            animate={{ width: i <= stepIndex ? "100%" : "0%" }}
                            transition={{ duration: 0.5, delay: 0.2 + i * 0.15 }}
                          />
                        </div>
                      )}
                      <motion.div
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.15 + i * 0.15, type: "spring", stiffness: 300 }}
                        className={clsx(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold",
                          i <= stepIndex
                            ? "border-accent bg-accent text-accent-ink"
                            : "border-line bg-surface text-muted",
                        )}
                      >
                        {i < stepIndex ? "✓" : i + 1}
                      </motion.div>
                    </div>
                  ))}
                </div>
                <div className="mt-1.5 flex justify-between text-[10px] text-muted">
                  {STEPS.map((step) => (
                    <span key={step.id}>{step.label}</span>
                  ))}
                </div>
                <p className="mt-2 text-xs font-medium text-accent">{order.eta}</p>
              </div>
            </motion.article>
          );
        })}
      </div>
    </Modal>
  );
}
