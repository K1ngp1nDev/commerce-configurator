"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { useCart, cartTotals } from "@/store/cart";
import { useSaved } from "@/store/saved";
import { useUI } from "@/store/ui";
import { formatPrice, getProduct } from "@/lib/catalog";
import { ProductArt } from "@/components/product-art";
import type { Order } from "@/lib/types";

type StepId = 0 | 1 | 2;

const STEPS = ["Details", "Shipping & payment", "Review"] as const;

interface FormState {
  name: string;
  email: string;
  address: string;
  city: string;
  zip: string;
  shippingMethod: "standard" | "express";
  cardName: string;
  cardNumber: string;
  cardExpiry: string;
}

const INITIAL: FormState = {
  name: "",
  email: "",
  address: "",
  city: "",
  zip: "",
  shippingMethod: "standard",
  cardName: "",
  cardNumber: "",
  cardExpiry: "",
};

function validateStep(step: StepId, form: FormState): Partial<Record<keyof FormState, string>> {
  const errors: Partial<Record<keyof FormState, string>> = {};
  if (step === 0) {
    if (form.name.trim().length < 2) errors.name = "Enter your full name";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errors.email = "Enter a valid email";
    if (form.address.trim().length < 5) errors.address = "Enter a street address";
    if (form.city.trim().length < 2) errors.city = "Enter a city";
    if (form.zip.trim().length < 3) errors.zip = "Enter a postal code";
  }
  if (step === 1) {
    if (form.cardName.trim().length < 2) errors.cardName = "Name on card is required";
    if (!/^\d{4} ?\d{4} ?\d{4} ?\d{4}$/.test(form.cardNumber.trim()))
      errors.cardNumber = "Use 16 digits (demo card: 4242 4242 4242 4242)";
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.cardExpiry.trim()))
      errors.cardExpiry = "Use MM/YY format";
  }
  return errors;
}

export function CheckoutView() {
  const { lines, clear } = useCart();
  const placeOrder = useSaved((s) => s.placeOrder);
  const toast = useUI((s) => s.toast);
  const totals = cartTotals(lines);

  const [step, setStep] = useState<StepId>(0);
  const [direction, setDirection] = useState(1);
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [touchedNext, setTouchedNext] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const expressFee = 19;
  const shipping =
    form.shippingMethod === "express" ? expressFee : totals.shipping;
  const grandTotal = totals.subtotal + shipping + totals.tax;

  const field = (key: keyof FormState) => ({
    value: form[key] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
      if (touchedNext) {
        setErrors(validateStep(step, { ...form, [key]: e.target.value }));
      }
    },
  });

  const goNext = () => {
    const errs = validateStep(step, form);
    setErrors(errs);
    setTouchedNext(true);
    if (Object.keys(errs).length === 0) {
      setDirection(1);
      setTouchedNext(false);
      setStep((s) => (s + 1) as StepId);
    }
  };

  const goBack = () => {
    setDirection(-1);
    setErrors({});
    setTouchedNext(false);
    setStep((s) => Math.max(0, s - 1) as StepId);
  };

  const handlePlaceOrder = () => {
    setPlacing(true);
    setTimeout(() => {
      const items = lines.map((l) => {
        const p = getProduct(l.productId);
        return {
          name: l.label ? `${p?.name} · ${l.label}` : (p?.name ?? l.productId),
          qty: l.qty,
          price: l.unitPrice,
        };
      });
      const order = placeOrder(items, Math.round(grandTotal * 100) / 100);
      setPlacedOrder(order);
      clear();
      setPlacing(false);
      toast("Order placed — thanks for trying the demo!");
    }, 1400);
  };

  const empty = mounted && lines.length === 0 && !placedOrder;

  const slide = useMemo(
    () => ({
      initial: { x: direction * 60, opacity: 0 },
      animate: { x: 0, opacity: 1 },
      exit: { x: direction * -60, opacity: 0 },
    }),
    [direction],
  );

  if (placedOrder) {
    return <SuccessView order={placedOrder} />;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">Checkout</h1>
      <p className="mt-1 text-sm text-muted">
        Mock checkout — nothing is charged, no data leaves your browser.
      </p>

      {empty ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-10 flex flex-col items-center gap-4 rounded-3xl border border-dashed border-line py-20 text-center"
        >
          <p className="font-display text-xl font-semibold">Your cart is empty</p>
          <p className="max-w-sm text-sm text-muted">
            Add a configured Aura One or something from the shop first.
          </p>
          <Link
            href="/products"
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-ink"
          >
            Go shopping
          </Link>
        </motion.div>
      ) : (
        <>
          {/* Stepper */}
          <div className="mt-8 flex items-center">
            {STEPS.map((label, i) => (
              <div key={label} className={clsx("flex items-center", i > 0 && "flex-1")}>
                {i > 0 && (
                  <div className="relative mx-2 h-0.5 flex-1 overflow-hidden rounded bg-line">
                    <motion.div
                      className="absolute inset-y-0 left-0 bg-accent"
                      animate={{ width: i <= step ? "100%" : "0%" }}
                      transition={{ duration: 0.4 }}
                    />
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <motion.div
                    animate={{
                      scale: i === step ? 1.1 : 1,
                      backgroundColor: i <= step ? "var(--accent)" : "var(--surface)",
                      color: i <= step ? "var(--accent-ink)" : "var(--muted)",
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-xs font-bold"
                  >
                    {i < step ? "✓" : i + 1}
                  </motion.div>
                  <span
                    className={clsx(
                      "hidden text-sm sm:block",
                      i === step ? "font-semibold" : "text-muted",
                    )}
                  >
                    {label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
            <div className="min-w-0">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  {...slide}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  {step === 0 && (
                    <div className="space-y-4">
                      <Field label="Full name" error={errors.name}>
                        <input {...field("name")} placeholder="Ada Lovelace" className={inputCls(!!errors.name)} />
                      </Field>
                      <Field label="Email" error={errors.email}>
                        <input {...field("email")} type="email" placeholder="ada@example.com" className={inputCls(!!errors.email)} />
                      </Field>
                      <Field label="Street address" error={errors.address}>
                        <input {...field("address")} placeholder="1 Analytical Engine Way" className={inputCls(!!errors.address)} />
                      </Field>
                      <div className="grid grid-cols-2 gap-4">
                        <Field label="City" error={errors.city}>
                          <input {...field("city")} placeholder="London" className={inputCls(!!errors.city)} />
                        </Field>
                        <Field label="Postal code" error={errors.zip}>
                          <input {...field("zip")} placeholder="EC1A" className={inputCls(!!errors.zip)} />
                        </Field>
                      </div>
                    </div>
                  )}

                  {step === 1 && (
                    <div className="space-y-6">
                      <div>
                        <p className="mb-2 text-sm font-semibold">Shipping method</p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {(
                            [
                              { id: "standard", title: "Standard", desc: "4–6 business days", price: totals.shipping === 0 ? "Free" : formatPrice(totals.shipping) },
                              { id: "express", title: "Express", desc: "1–2 business days", price: formatPrice(expressFee) },
                            ] as const
                          ).map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setForm((f) => ({ ...f, shippingMethod: m.id }))}
                              className={clsx(
                                "rounded-2xl border p-4 text-left transition-colors",
                                form.shippingMethod === m.id
                                  ? "border-accent bg-accent-soft"
                                  : "border-line bg-surface hover:border-accent/50",
                              )}
                            >
                              <span className="flex justify-between text-sm font-semibold">
                                {m.title} <span>{m.price}</span>
                              </span>
                              <span className="text-xs text-muted">{m.desc}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-4">
                        <p className="text-sm font-semibold">Payment (mock)</p>
                        <Field label="Name on card" error={errors.cardName}>
                          <input {...field("cardName")} placeholder="ADA LOVELACE" className={inputCls(!!errors.cardName)} />
                        </Field>
                        <Field label="Card number" error={errors.cardNumber}>
                          <input {...field("cardNumber")} inputMode="numeric" placeholder="4242 4242 4242 4242" className={inputCls(!!errors.cardNumber)} />
                        </Field>
                        <div className="grid grid-cols-2 gap-4">
                          <Field label="Expiry" error={errors.cardExpiry}>
                            <input {...field("cardExpiry")} placeholder="12/28" className={inputCls(!!errors.cardExpiry)} />
                          </Field>
                          <Field label="CVC">
                            <input placeholder="•••" disabled className={clsx(inputCls(false), "opacity-60")} />
                          </Field>
                        </div>
                        <p className="rounded-xl bg-surface-2 px-3 py-2 text-xs text-muted">
                          This is a portfolio demo. Card fields validate format only and
                          are never transmitted.
                        </p>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-4">
                      <div className="rounded-2xl border border-line bg-surface p-4 text-sm">
                        <p className="font-semibold">Ship to</p>
                        <p className="mt-1 text-muted">
                          {form.name} · {form.address}, {form.city} {form.zip}
                        </p>
                        <p className="text-muted">{form.email}</p>
                        <p className="mt-1 text-muted">
                          {form.shippingMethod === "express" ? "Express (1–2 days)" : "Standard (4–6 days)"}
                        </p>
                      </div>
                      <ul className="space-y-2">
                        {lines.map((l) => {
                          const p = getProduct(l.productId);
                          if (!p) return null;
                          return (
                            <li key={l.key} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-sm">
                              <div className="h-12 w-12 shrink-0 rounded-xl bg-surface-2 p-1">
                                <ProductArt kind={p.art} color={p.artColor} className="h-full w-full" shadow={false} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-medium">{p.name}</p>
                                {l.label && <p className="truncate text-xs text-muted">{l.label}</p>}
                              </div>
                              <p className="shrink-0 text-muted">×{l.qty}</p>
                              <p className="shrink-0 font-semibold">{formatPrice(l.unitPrice * l.qty)}</p>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 flex justify-between">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={goBack}
                    className="rounded-full border border-line px-6 py-2.5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
                  >
                    Back
                  </button>
                ) : (
                  <span />
                )}
                {step < 2 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    className="rounded-full bg-accent px-8 py-2.5 text-sm font-semibold text-accent-ink transition-transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePlaceOrder}
                    disabled={placing}
                    className="flex items-center gap-2 rounded-full bg-accent px-8 py-2.5 text-sm font-semibold text-accent-ink transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70"
                  >
                    {placing && (
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                        className="block h-3.5 w-3.5 rounded-full border-2 border-accent-ink border-t-transparent"
                      />
                    )}
                    {placing ? "Placing order…" : `Place order · ${formatPrice(grandTotal)}`}
                  </button>
                )}
              </div>
            </div>

            {/* Order summary */}
            <aside className="h-fit rounded-3xl border border-line bg-surface p-5 lg:sticky lg:top-24">
              <h2 className="font-display text-base font-semibold">Order summary</h2>
              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-muted">
                  <dt>Subtotal</dt>
                  <dd className="text-ink">{formatPrice(totals.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-muted">
                  <dt>Shipping</dt>
                  <dd className="text-ink">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
                </div>
                <div className="flex justify-between text-muted">
                  <dt>Est. tax</dt>
                  <dd className="text-ink">{formatPrice(Math.round(totals.tax * 100) / 100)}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
                  <dt>Total</dt>
                  <dd>{formatPrice(Math.round(grandTotal * 100) / 100)}</dd>
                </div>
              </dl>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}

function SuccessView({ order }: { order: Order }) {
  const setOrdersOpen = useUI((s) => s.setOrdersOpen);
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center sm:px-6">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
        className="flex h-20 w-20 items-center justify-center rounded-full bg-success/15 text-success"
      >
        <motion.svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <motion.path
            d="M4 12.5l5 5L20 6.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: 0.35 }}
          />
        </motion.svg>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h1 className="mt-6 font-display text-3xl font-semibold">Order confirmed</h1>
        <p className="mt-2 text-sm text-muted">
          Order <span className="font-semibold text-ink">{order.id}</span> ·{" "}
          {formatPrice(order.total)} · {order.eta}
        </p>
        <p className="mt-1 text-xs text-muted">
          (Demo only — nothing was charged and nothing will ship.)
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setOrdersOpen(true)}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-ink"
          >
            Track order
          </button>
          <Link
            href="/products"
            className="rounded-full border border-line px-6 py-2.5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
          >
            Keep browsing
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      <AnimatePresence>
        {error && (
          <motion.span
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="block overflow-hidden text-xs font-medium text-accent"
          >
            <span className="block pt-1">{error}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}

function inputCls(invalid: boolean) {
  return clsx(
    "w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-muted",
    invalid ? "border-accent" : "border-line focus:border-accent",
  );
}
