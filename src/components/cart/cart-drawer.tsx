"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useCart, cartTotals } from "@/store/cart";
import { useUI } from "@/store/ui";
import { getProduct, formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/catalog";
import { ProductArt } from "@/components/product-art";
import { AnimatedPrice } from "@/components/animated-price";

export function CartDrawer() {
  const { cartOpen, setCartOpen } = useUI();
  const { lines, updateQty, remove } = useCart();
  const totals = cartTotals(lines);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [cartOpen, setCartOpen]);

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <motion.aside
            role="dialog"
            aria-label="Shopping cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 36 }}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-line bg-bg shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-display text-lg font-semibold">
                Your cart
                {lines.length > 0 && (
                  <span className="ml-2 text-sm font-normal text-muted">
                    {lines.reduce((n, l) => n + l.qty, 0)} item(s)
                  </span>
                )}
              </h2>
              <button
                type="button"
                aria-label="Close cart"
                onClick={() => setCartOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-ink"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            {lines.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center"
              >
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  className="flex h-24 w-24 items-center justify-center rounded-full bg-surface-2 text-muted"
                >
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 6h15l-1.5 9h-12z" />
                    <path d="M6 6L5 3H2" />
                    <circle cx="9" cy="20" r="1.5" />
                    <circle cx="17" cy="20" r="1.5" />
                  </svg>
                </motion.div>
                <div>
                  <p className="font-display text-lg font-semibold">Your cart is empty</p>
                  <p className="mt-1 text-sm text-muted">
                    Build your perfect pair in the configurator, or browse the shop.
                  </p>
                </div>
                <Link
                  href="/configure/aura-one"
                  onClick={() => setCartOpen(false)}
                  className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-transform hover:scale-[1.03] active:scale-[0.98]"
                >
                  Start configuring
                </Link>
              </motion.div>
            ) : (
              <>
                <div className="border-b border-line px-5 py-3">
                  {totals.freeShippingRemaining > 0 ? (
                    <p className="text-xs text-muted">
                      Add{" "}
                      <span className="font-semibold text-ink">
                        {formatPrice(totals.freeShippingRemaining)}
                      </span>{" "}
                      more for free shipping (over {formatPrice(FREE_SHIPPING_THRESHOLD)})
                    </p>
                  ) : (
                    <p className="text-xs font-medium text-success">
                      You unlocked free shipping
                    </p>
                  )}
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <motion.div
                      className="h-full rounded-full bg-accent"
                      animate={{ width: `${totals.freeShippingProgress * 100}%` }}
                      transition={{ type: "spring", stiffness: 120, damping: 22 }}
                    />
                  </div>
                </div>

                <ul className="flex-1 overflow-y-auto px-5 py-2">
                  <AnimatePresence initial={false}>
                    {lines.map((line) => {
                      const product = getProduct(line.productId);
                      if (!product) return null;
                      const finish = line.config
                        ? product.finishes.find((f) => f.id === line.config?.finishId)
                        : undefined;
                      return (
                        <motion.li
                          key={line.key}
                          layout
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0, x: 40 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden border-b border-line last:border-b-0"
                        >
                          <div className="flex gap-3 py-4">
                            <div className="h-20 w-20 shrink-0 rounded-2xl bg-surface-2 p-1.5">
                              <ProductArt
                                kind={product.art}
                                color={finish?.hex ?? product.artColor}
                                className="h-full w-full"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold">{product.name}</p>
                                  {line.label && (
                                    <p className="truncate text-xs text-muted">{line.label}</p>
                                  )}
                                  {line.config && line.config.addonIds.length > 0 && (
                                    <p className="truncate text-xs text-muted">
                                      +{line.config.addonIds.length} add-on(s)
                                    </p>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  aria-label={`Remove ${product.name}`}
                                  onClick={() => remove(line.key)}
                                  className="text-muted transition-colors hover:text-accent"
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                                    <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13h10l1-13" />
                                  </svg>
                                </button>
                              </div>
                              <div className="mt-2 flex items-center justify-between">
                                <div className="flex items-center rounded-full border border-line">
                                  <button
                                    type="button"
                                    aria-label="Decrease quantity"
                                    onClick={() => updateQty(line.key, line.qty - 1)}
                                    className="flex h-7 w-7 items-center justify-center text-muted hover:text-ink"
                                  >
                                    −
                                  </button>
                                  <motion.span
                                    key={line.qty}
                                    initial={{ scale: 1.25 }}
                                    animate={{ scale: 1 }}
                                    className="w-6 text-center text-sm font-semibold"
                                  >
                                    {line.qty}
                                  </motion.span>
                                  <button
                                    type="button"
                                    aria-label="Increase quantity"
                                    onClick={() => updateQty(line.key, line.qty + 1)}
                                    className="flex h-7 w-7 items-center justify-center text-muted hover:text-ink"
                                  >
                                    +
                                  </button>
                                </div>
                                <p className="text-sm font-semibold">
                                  {formatPrice(line.unitPrice * line.qty)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>

                <div className="border-t border-line px-5 py-4">
                  <dl className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-muted">
                      <dt>Subtotal</dt>
                      <dd className="text-ink">
                        <AnimatedPrice value={totals.subtotal} />
                      </dd>
                    </div>
                    <div className="flex justify-between text-muted">
                      <dt>Shipping</dt>
                      <dd className="text-ink">
                        {totals.shipping === 0 ? "Free" : formatPrice(totals.shipping)}
                      </dd>
                    </div>
                    <div className="flex justify-between text-muted">
                      <dt>Est. tax (8%)</dt>
                      <dd className="text-ink">{formatPrice(Math.round(totals.tax * 100) / 100)}</dd>
                    </div>
                    <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
                      <dt>Total</dt>
                      <dd>
                        <AnimatedPrice value={totals.total} />
                      </dd>
                    </div>
                  </dl>
                  <Link
                    href="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="mt-4 block w-full rounded-full bg-accent py-3 text-center text-sm font-semibold text-accent-ink transition-transform hover:scale-[1.01] active:scale-[0.99]"
                  >
                    Checkout
                  </Link>
                  <p className="mt-2 text-center text-[11px] text-muted">
                    Demo checkout — no payment is processed
                  </p>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
