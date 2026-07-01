"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/catalog";
import { ProductArt } from "./product-art";
import { StockBadge } from "./stock-badge";
import { useCart } from "@/store/cart";
import { useUI } from "@/store/ui";

export function ProductCard({ product }: { product: Product }) {
  const addProduct = useCart((s) => s.addProduct);
  const { toast, setCartOpen } = useUI();

  const href = product.configurable ? `/configure/${product.slug}` : undefined;

  const body = (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-surface-2 p-6 transition-colors group-hover:bg-accent-soft">
        {product.badges.length > 0 && (
          <div className="absolute left-3 top-3 z-10 flex gap-1.5">
            {product.badges.map((b) => (
              <span
                key={b}
                className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink shadow-sm"
              >
                {b}
              </span>
            ))}
          </div>
        )}
        <motion.div
          className="mx-auto aspect-square w-full max-w-44"
          whileHover={{ scale: 1.06, rotate: -1.5 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
        >
          <ProductArt kind={product.art} color={product.artColor} className="h-full w-full" />
        </motion.div>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-1 pt-3">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-base font-semibold">{product.name}</h3>
          <p className="shrink-0 text-sm font-semibold">
            {product.configurable && <span className="text-xs font-normal text-muted">from </span>}
            {formatPrice(product.basePrice)}
          </p>
        </div>
        <p className="text-sm text-muted">{product.tagline}</p>
        <div className="flex items-center gap-1 text-xs text-muted">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="text-warn">
            <path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 6.9L12 17.5 5.8 21l1.4-6.9L2 9.4l7-.8z" />
          </svg>
          {product.rating} · {product.reviews.toLocaleString()} reviews
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <StockBadge stock={product.stock} />
        </div>
      </div>
    </>
  );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      whileTap={{ scale: 0.985 }}
      className="group flex h-full flex-col rounded-3xl border border-line bg-surface p-3 shadow-sm transition-shadow hover:shadow-lg"
    >
      {href ? (
        <Link href={href} className="flex flex-1 flex-col">
          {body}
        </Link>
      ) : (
        <div className="flex flex-1 flex-col">{body}</div>
      )}
      <div className="px-1 pb-1 pt-3">
        {product.configurable ? (
          <Link
            href={href!}
            className="block w-full rounded-full border border-accent py-2 text-center text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink"
          >
            Configure
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => {
              addProduct(product.id);
              toast(`${product.name} added to cart`);
              setCartOpen(true);
            }}
            className="w-full rounded-full border border-line py-2 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
          >
            Add to cart
          </button>
        )}
      </div>
    </motion.div>
  );
}
