"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { formatPrice, getProduct, PRODUCTS } from "@/lib/catalog";
import type { Configuration } from "@/lib/types";
import { configPrice, defaultConfig } from "@/lib/pricing";
import { ProductArt } from "@/components/product-art";
import { ProductCard } from "@/components/product-card";
import { StockBadge } from "@/components/stock-badge";
import { AnimatedPrice } from "@/components/animated-price";
import { Modal } from "@/components/modal";
import { useCart } from "@/store/cart";
import { useSaved } from "@/store/saved";
import { useUI } from "@/store/ui";

export function ConfiguratorView({ productId }: { productId: string }) {
  const product = getProduct(productId)!;
  const [config, setConfig] = useState<Configuration>(() => defaultConfig(productId));
  const [compareOpen, setCompareOpen] = useState(false);

  const addConfiguration = useCart((s) => s.addConfiguration);
  const { saveConfig, configs, removeConfig } = useSaved();
  const { toast, setCartOpen } = useUI();

  const finish = product.finishes.find((f) => f.id === config.finishId)!;
  const material = product.materials.find((m) => m.id === config.materialId)!;
  const variant = product.variants.find((v) => v.id === config.variantId)!;
  const price = useMemo(() => configPrice(config), [config]);

  const specs = { ...product.baseSpecs, ...variant.specs };
  const addons = product.addonIds
    .map((id) => getProduct(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const recommendations = PRODUCTS.filter(
    (p) => p.id !== product.id && !config.addonIds.includes(p.id),
  ).slice(0, 4);

  const set = (patch: Partial<Configuration>) =>
    setConfig((c) => ({ ...c, ...patch }));

  const toggleAddon = (id: string) =>
    setConfig((c) => ({
      ...c,
      addonIds: c.addonIds.includes(id)
        ? c.addonIds.filter((a) => a !== id)
        : [...c.addonIds, id],
    }));

  const handleAddToCart = () => {
    addConfiguration(config);
    toast("Configuration added to cart");
    setCartOpen(true);
  };

  const handleSave = () => {
    saveConfig(config);
    toast("Configuration saved");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Configurator
          </p>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">{product.name}</h1>
          <p className="mt-1 text-sm text-muted">{product.tagline}</p>
        </div>
        <StockBadge stock={product.stock} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        {/* Visual */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div
            className="relative overflow-hidden rounded-3xl border border-line p-8 transition-colors duration-700 sm:p-12"
            style={{
              background: `radial-gradient(120% 100% at 30% 20%, ${finish.glow}26, transparent 60%), var(--surface-2)`,
            }}
          >
            <div className="cc-float mx-auto max-w-sm">
              <motion.div
                key={`${config.finishId}-${config.materialId}`}
                initial={{ opacity: 0, scale: 0.93, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductArt
                  kind={product.art}
                  color={finish.hex}
                  padColor={material.swatch}
                  className="h-auto w-full drop-shadow-2xl"
                />
              </motion.div>
            </div>
            <div className="absolute left-4 top-4 rounded-full bg-surface/90 px-3 py-1 text-xs font-medium shadow backdrop-blur">
              <AnimatePresence mode="wait">
                <motion.span
                  key={`${finish.name}-${material.name}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                >
                  {finish.name} · {material.name}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          {/* Live specs */}
          <div className="mt-4 rounded-3xl border border-line bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold">Specifications</h2>
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="text-xs font-semibold text-accent hover:underline"
              >
                Compare variants
              </button>
            </div>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              {Object.entries(specs).map(([key, value]) => (
                <div key={key} className="flex justify-between gap-3 border-b border-line py-1.5 last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0">
                  <dt className="text-muted">{key}</dt>
                  <dd className="text-right font-medium">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={value}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.2 }}
                        className="inline-block"
                      >
                        {value}
                      </motion.span>
                    </AnimatePresence>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Options */}
        <div className="space-y-7">
          {/* Finish */}
          <section>
            <OptionHeading label="Finish" value={finish.name} delta={finish.priceDelta} />
            <div className="flex flex-wrap gap-3">
              {product.finishes.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-label={`${f.name} finish`}
                  aria-pressed={f.id === config.finishId}
                  onClick={() => set({ finishId: f.id })}
                  className="group relative"
                >
                  <span
                    className={clsx(
                      "block h-11 w-11 rounded-full border-2 transition-transform group-hover:scale-110 group-active:scale-95",
                      f.id === config.finishId ? "border-accent" : "border-line",
                    )}
                    style={{
                      background: `linear-gradient(135deg, ${f.glow}, ${f.hex} 55%, ${f.shade})`,
                    }}
                  />
                  {f.id === config.finishId && (
                    <motion.span
                      layoutId="finish-ring"
                      className="absolute -inset-1 rounded-full border-2 border-accent"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* Material */}
          <section>
            <OptionHeading label="Ear pads" value={material.name} delta={material.priceDelta} />
            <div className="grid gap-2">
              {product.materials.map((m) => (
                <OptionCard
                  key={m.id}
                  selected={m.id === config.materialId}
                  onClick={() => set({ materialId: m.id })}
                  title={m.name}
                  description={m.description}
                  delta={m.priceDelta}
                  swatch={m.swatch}
                />
              ))}
            </div>
          </section>

          {/* Variant */}
          <section>
            <OptionHeading label="Driver package" value={variant.name} delta={variant.priceDelta} />
            <div className="grid gap-2">
              {product.variants.map((v) => (
                <OptionCard
                  key={v.id}
                  selected={v.id === config.variantId}
                  onClick={() => set({ variantId: v.id })}
                  title={v.name}
                  description={v.blurb}
                  delta={v.priceDelta}
                />
              ))}
            </div>
          </section>

          {/* Add-ons */}
          <section>
            <OptionHeading
              label="Add-ons"
              value={`${config.addonIds.length} selected`}
              delta={0}
            />
            <div className="grid grid-cols-2 gap-2">
              {addons.map((a) => {
                const selected = config.addonIds.includes(a.id);
                return (
                  <motion.button
                    key={a.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleAddon(a.id)}
                    whileTap={{ scale: 0.97 }}
                    className={clsx(
                      "relative rounded-2xl border p-3 text-left transition-colors",
                      selected
                        ? "border-accent bg-accent-soft"
                        : "border-line bg-surface hover:border-accent/50",
                    )}
                  >
                    <AnimatePresence>
                      {selected && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-ink"
                        >
                          ✓
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <div className="h-14 w-14">
                      <ProductArt kind={a.art} color={a.artColor} className="h-full w-full" shadow={false} />
                    </div>
                    <p className="mt-1 text-sm font-semibold leading-tight">{a.name}</p>
                    <p className="text-xs text-muted">+{formatPrice(a.basePrice)}</p>
                  </motion.button>
                );
              })}
            </div>
          </section>

          {/* Price + actions */}
          <section className="rounded-3xl border border-line bg-surface p-5">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs text-muted">Your build</p>
                <AnimatedPrice
                  value={price}
                  className="font-display text-3xl font-semibold"
                />
              </div>
              <p className="text-xs text-muted">
                Free shipping over $300
                <br />
                30-day returns
              </p>
            </div>
            <div className="mt-4 flex gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleAddToCart}
                className="flex-1 rounded-full bg-accent py-3 text-sm font-semibold text-accent-ink shadow-lg shadow-accent/25 transition-transform hover:scale-[1.01]"
              >
                Add to cart · {formatPrice(price)}
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={handleSave}
                aria-label="Save configuration"
                className="rounded-full border border-line px-4 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
              >
                Save
              </motion.button>
            </div>
          </section>

          {/* Saved configs */}
          <AnimatePresence>
            {configs.length > 0 && (
              <motion.section
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                  Saved builds (demo)
                </p>
                <ul className="space-y-2">
                  <AnimatePresence initial={false}>
                    {configs.map((c) => (
                      <motion.li
                        key={c.id}
                        layout
                        initial={{ opacity: 0, x: -14 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 14 }}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-2.5 text-sm"
                      >
                        <button
                          type="button"
                          onClick={() => setConfig(c.config)}
                          className="min-w-0 flex-1 truncate text-left font-medium hover:text-accent"
                        >
                          {c.label}
                          {c.config.addonIds.length > 0 &&
                            ` · +${c.config.addonIds.length} add-on(s)`}
                        </button>
                        <span className="shrink-0 text-muted">{formatPrice(c.price)}</span>
                        <button
                          type="button"
                          aria-label="Delete saved build"
                          onClick={() => removeConfig(c.id)}
                          className="shrink-0 text-muted hover:text-accent"
                        >
                          ✕
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Recommendations */}
      <section className="mt-16">
        <h2 className="mb-4 font-display text-2xl font-semibold">Pairs well with</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recommendations.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Compare modal */}
      <Modal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Compare driver packages"
        wide
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="w-40 py-2 text-left font-medium text-muted">Spec</th>
                {product.variants.map((v) => (
                  <th key={v.id} className="px-3 py-2 text-left">
                    <span
                      className={clsx(
                        "font-display text-base font-semibold",
                        v.id === config.variantId && "text-accent",
                      )}
                    >
                      {v.name}
                    </span>
                    <p className="text-xs font-normal text-muted">
                      {v.priceDelta === 0 ? "Included" : `+${formatPrice(v.priceDelta)}`}
                    </p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from(
                new Set(product.variants.flatMap((v) => Object.keys(v.specs))),
              ).map((specKey) => (
                <tr key={specKey} className="border-t border-line">
                  <td className="py-2.5 pr-3 text-muted">{specKey}</td>
                  {product.variants.map((v) => (
                    <td
                      key={v.id}
                      className={clsx(
                        "px-3 py-2.5",
                        v.id === config.variantId && "font-medium text-accent",
                      )}
                    >
                      {v.specs[specKey] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-line">
                <td className="py-2.5 pr-3 text-muted">Choose</td>
                {product.variants.map((v) => (
                  <td key={v.id} className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        set({ variantId: v.id });
                        setCompareOpen(false);
                      }}
                      className={clsx(
                        "rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors",
                        v.id === config.variantId
                          ? "border-accent bg-accent text-accent-ink"
                          : "border-line hover:border-accent hover:text-accent",
                      )}
                    >
                      {v.id === config.variantId ? "Selected" : "Select"}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Modal>

      {/* Mobile sticky price bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-wide text-muted">Your build</p>
            <AnimatedPrice value={price} className="font-display text-xl font-semibold" />
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-ink active:scale-95"
          >
            Add to cart
          </button>
        </div>
      </div>
      <div className="h-16 lg:hidden" />
    </div>
  );
}

function OptionHeading({
  label,
  value,
  delta,
}: {
  label: string;
  value: string;
  delta: number;
}) {
  return (
    <div className="mb-3 flex items-baseline justify-between">
      <h2 className="font-display text-base font-semibold">{label}</h2>
      <p className="text-xs text-muted">
        <AnimatePresence mode="wait">
          <motion.span
            key={value}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="inline-block"
          >
            {value}
            {delta > 0 && <span className="text-accent"> +{formatPrice(delta)}</span>}
          </motion.span>
        </AnimatePresence>
      </p>
    </div>
  );
}

function OptionCard({
  selected,
  onClick,
  title,
  description,
  delta,
  swatch,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  description: string;
  delta: number;
  swatch?: string;
}) {
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      whileTap={{ scale: 0.985 }}
      className={clsx(
        "flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors",
        selected
          ? "border-accent bg-accent-soft"
          : "border-line bg-surface hover:border-accent/50",
      )}
    >
      {swatch && (
        <span
          className="h-9 w-9 shrink-0 rounded-full border border-line"
          style={{ background: `linear-gradient(135deg, ${swatch}, ${swatch}cc)` }}
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-semibold">{title}</span>
          <span className={clsx("shrink-0 text-xs", selected ? "text-accent" : "text-muted")}>
            {delta === 0 ? "Included" : `+${formatPrice(delta)}`}
          </span>
        </span>
        <span className="mt-0.5 block text-xs text-muted">{description}</span>
      </span>
      <span
        className={clsx(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          selected ? "border-accent bg-accent" : "border-line",
        )}
      >
        {selected && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="h-1.5 w-1.5 rounded-full bg-accent-ink"
          />
        )}
      </span>
    </motion.button>
  );
}
