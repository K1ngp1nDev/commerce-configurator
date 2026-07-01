import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
          <div className="max-w-xs">
            <p className="font-display text-lg font-semibold">Aura Acoustics</p>
            <p className="mt-2 text-sm text-muted">
              A frontend-only portfolio demo. Every product, price, review count,
              and order on this site is synthetic.
            </p>
          </div>
          <div className="flex gap-12 text-sm">
            <div className="flex flex-col gap-2">
              <p className="font-medium">Browse</p>
              <Link href="/products" className="text-muted hover:text-ink">All products</Link>
              <Link href="/products?category=over-ear" className="text-muted hover:text-ink">Over-ear</Link>
              <Link href="/products?category=accessories" className="text-muted hover:text-ink">Accessories</Link>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-medium">Build</p>
              <Link href="/configure/aura-one" className="text-muted hover:text-ink">Configurator</Link>
              <Link href="/checkout" className="text-muted hover:text-ink">Checkout</Link>
            </div>
          </div>
        </div>
        <p className="mt-8 border-t border-line pt-4 text-xs text-muted">
          Synthetic demo data · No real orders are processed · Built as a
          portfolio piece
        </p>
      </div>
    </footer>
  );
}
