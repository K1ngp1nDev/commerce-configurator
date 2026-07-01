"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CATEGORIES, PRODUCTS, getProduct } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { ProductArt } from "@/components/product-art";

const HERO_FINISHES = getProduct("aura-one")?.finishes ?? [];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } },
};

export function HomeView() {
  const [finishIdx, setFinishIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setFinishIdx((i) => (i + 1) % HERO_FINISHES.length),
      3200,
    );
    return () => clearInterval(id);
  }, []);

  const finish = HERO_FINISHES[finishIdx];
  const featured = PRODUCTS.filter((p) =>
    ["aura-one", "pulse-buds", "aura-lite", "dac-portable"].includes(p.id),
  );

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40 transition-colors duration-1000"
          style={{
            background: `radial-gradient(600px 400px at 75% 30%, ${finish?.glow}33, transparent 70%)`,
          }}
        />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20">
          <motion.div variants={container} initial="hidden" animate="show">
            <motion.p
              variants={item}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Portfolio demo · synthetic data
            </motion.p>
            <motion.h1
              variants={item}
              className="font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
            >
              Sound, built{" "}
              <br />
              <span className="text-accent">your way.</span>
            </motion.h1>
            <motion.p variants={item} className="mt-5 max-w-md text-base text-muted sm:text-lg">
              Configure the Aura One from headband to ear pad — five finishes,
              three materials, three driver packages. Watch the price and specs
              update live.
            </motion.p>
            <motion.div variants={item} className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/configure/aura-one"
                className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-ink shadow-lg shadow-accent/25 transition-transform hover:scale-[1.03] active:scale-[0.98]"
              >
                Open the configurator
              </Link>
              <Link
                href="/products"
                className="rounded-full border border-line bg-surface px-6 py-3 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
              >
                Browse all products
              </Link>
            </motion.div>
            <motion.div variants={item} className="mt-8 flex items-center gap-3">
              <div className="flex gap-1.5">
                {HERO_FINISHES.map((f, i) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-label={`Preview ${f.name} finish`}
                    onClick={() => setFinishIdx(i)}
                    className="relative h-6 w-6 rounded-full border-2 transition-transform hover:scale-110"
                    style={{
                      backgroundColor: f.hex,
                      borderColor: i === finishIdx ? "var(--accent)" : "var(--line)",
                    }}
                  />
                ))}
              </div>
              <AnimatePresence mode="wait">
                <motion.span
                  key={finish?.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="text-sm font-medium text-muted"
                >
                  {finish?.name}
                </motion.span>
              </AnimatePresence>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-md"
          >
            <div
              aria-hidden
              className="absolute inset-6 rounded-full opacity-25 blur-3xl transition-colors duration-1000"
              style={{ backgroundColor: finish?.glow }}
            />
            <div className="cc-float relative">
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={finish?.id}
                  initial={{ opacity: 0, rotate: -6, scale: 0.94 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 6, scale: 0.94 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ProductArt
                    kind="headphones"
                    color={finish?.hex ?? "#3a3f47"}
                    className="h-auto w-full drop-shadow-2xl"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="absolute -right-1 top-6 rounded-2xl border border-line bg-surface/90 px-4 py-2.5 shadow-lg backdrop-blur sm:right-4"
            >
              <p className="text-[11px] text-muted">Battery</p>
              <p className="text-sm font-semibold">40 h ANC on</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="absolute -left-1 bottom-10 rounded-2xl border border-line bg-surface/90 px-4 py-2.5 shadow-lg backdrop-blur sm:left-4"
            >
              <p className="text-[11px] text-muted">Driver</p>
              <p className="text-sm font-semibold">50 mm planar</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Category chips */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          className="flex flex-wrap gap-2"
        >
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={cat.id === "all" ? "/products" : `/products?category=${cat.id}`}
              className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent hover:shadow-md"
            >
              {cat.label}
            </Link>
          ))}
        </motion.div>
      </section>

      {/* Featured products */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">Featured</h2>
            <p className="mt-1 text-sm text-muted">The gear reviewers keep on their desks.</p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-accent hover:underline">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProductCard product={p} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Configurator CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-3xl border border-line bg-ink px-6 py-12 text-bg sm:px-12"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent opacity-30 blur-3xl"
          />
          <div className="relative grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
            <div>
              <h2 className="font-display text-3xl font-semibold sm:text-4xl">
                135 combinations.
                <br />
                One that&apos;s yours.
              </h2>
              <p className="mt-3 max-w-md text-sm opacity-75 sm:text-base">
                Finish, ear pad material, driver package, and add-ons — the
                configurator prices your exact build in real time and lets you
                compare variants side by side.
              </p>
              <Link
                href="/configure/aura-one"
                className="mt-6 inline-block rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-ink transition-transform hover:scale-[1.03] active:scale-[0.98]"
              >
                Build your Aura One
              </Link>
            </div>
            <div className="mx-auto grid w-full max-w-xs grid-cols-3 gap-3">
              {HERO_FINISHES.slice(0, 3).map((f, i) => (
                <motion.div
                  key={f.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.12 }}
                  className="rounded-2xl bg-white/5 p-2 backdrop-blur"
                >
                  <ProductArt kind="headphones" color={f.hex} className="h-auto w-full" shadow={false} />
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
