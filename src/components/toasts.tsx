"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useUI } from "@/store/ui";

export function Toasts() {
  const { toasts, dismissToast } = useUI();

  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[70] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            type="button"
            layout
            initial={{ y: 24, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 12, opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            onClick={() => dismissToast(t.id)}
            className="pointer-events-auto w-full rounded-2xl border border-line bg-ink px-4 py-3 text-left text-sm font-medium text-bg shadow-xl"
          >
            {t.message}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
