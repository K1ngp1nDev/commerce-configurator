"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { ThemeToggle } from "./theme-toggle";
import { useCart, cartCount } from "@/store/cart";
import { useUI } from "@/store/ui";
import { useIsClient } from "@/lib/use-is-client";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/configure/aura-one", label: "Configurator" },
];

export function Header() {
  const pathname = usePathname();
  const lines = useCart((s) => s.lines);
  const { setCartOpen, setOrdersOpen, mobileNavOpen, setMobileNavOpen } = useUI();
  const isClient = useIsClient();
  const count = isClient ? cartCount(lines) : 0;

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname, setMobileNavOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileNavOpen}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface md:hidden"
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
        >
          <div className="relative h-4 w-4">
            <motion.span
              animate={{
                rotate: mobileNavOpen ? 45 : 0,
                y: mobileNavOpen ? 0 : -5,
              }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="absolute left-0 top-[7px] block h-0.5 w-full rounded bg-ink"
            />
            <motion.span
              animate={{ opacity: mobileNavOpen ? 0 : 1 }}
              transition={{ duration: 0.12 }}
              className="absolute left-0 top-[7px] block h-0.5 w-full rounded bg-ink"
            />
            <motion.span
              animate={{
                rotate: mobileNavOpen ? -45 : 0,
                y: mobileNavOpen ? 0 : 5,
              }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="absolute left-0 top-[7px] block h-0.5 w-full rounded bg-ink"
            />
          </div>
        </button>

        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-ink">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
              <rect x="3" y="14" width="4" height="6" rx="2" />
              <rect x="17" y="14" width="4" height="6" rx="2" />
            </svg>
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            Aura Acoustics
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 md:flex">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href.split("/").slice(0, 2).join("/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "relative rounded-full px-3.5 py-1.5 text-sm transition-colors",
                  active ? "text-ink" : "text-muted hover:text-ink",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-surface-2"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setOrdersOpen(true)}
            className="rounded-full px-3.5 py-1.5 text-sm text-muted transition-colors hover:text-ink"
          >
            Orders
          </button>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden rounded-full border border-line px-2.5 py-1 text-[11px] uppercase tracking-wider text-muted lg:block">
            Demo store
          </span>
          <ThemeToggle />
          <button
            type="button"
            aria-label="Open cart"
            onClick={() => setCartOpen(true)}
            className="relative flex h-9 items-center gap-2 rounded-full border border-line bg-surface px-3 text-sm transition-colors hover:border-accent"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 6h15l-1.5 9h-12z" />
              <path d="M6 6L5 3H2" />
              <circle cx="9" cy="20" r="1.5" />
              <circle cx="17" cy="20" r="1.5" />
            </svg>
            <span className="hidden sm:inline">Cart</span>
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key="badge"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-accent-ink"
                >
                  <motion.span key={count} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                    {count}
                  </motion.span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileNavOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-t border-line md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              {NAV.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ x: -12, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <Link
                    href={item.href}
                    className="block rounded-xl px-3 py-2.5 text-base font-medium hover:bg-surface-2"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
              <motion.button
                type="button"
                initial={{ x: -12, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.15 }}
                onClick={() => {
                  setMobileNavOpen(false);
                  setOrdersOpen(true);
                }}
                className="rounded-xl px-3 py-2.5 text-left text-base font-medium hover:bg-surface-2"
              >
                Orders
              </motion.button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
