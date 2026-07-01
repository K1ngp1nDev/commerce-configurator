import clsx from "clsx";
import type { StockStatus } from "@/lib/types";

export function StockBadge({ stock, className }: { stock: StockStatus; className?: string }) {
  const base = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium";
  if (stock.kind === "in-stock") {
    return (
      <span className={clsx(base, "bg-success/10 text-success", className)}>
        <Dot /> In stock · Free returns
      </span>
    );
  }
  if (stock.kind === "low-stock") {
    return (
      <span className={clsx(base, "bg-warn/10 text-warn", className)}>
        <Dot /> Only {stock.remaining} left
      </span>
    );
  }
  return (
    <span className={clsx(base, "bg-accent/10 text-accent", className)}>
      <Dot /> Preorder · {stock.ships}
    </span>
  );
}

function Dot() {
  return <span className="h-1.5 w-1.5 rounded-full bg-current" />;
}
