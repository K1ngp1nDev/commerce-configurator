"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { formatPrice } from "@/lib/catalog";

export function AnimatedPrice({ value, className }: { value: number; className?: string }) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => formatPrice(Math.round(v)));
  const prev = useRef(value);

  useEffect(() => {
    if (prev.current !== value) {
      const controls = animate(mv, value, { duration: 0.5, ease: "easeOut" });
      prev.current = value;
      return controls.stop;
    }
  }, [value, mv]);

  return <motion.span className={className}>{text}</motion.span>;
}
