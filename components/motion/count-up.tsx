"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

interface CountUpProps {
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

/** Animated number that counts up once when scrolled into view. */
export function CountUp({
  to,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1.4,
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [text, setText] = useState(() =>
    format(0, decimals, prefix, suffix),
  );

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      let cancelled = false;
      queueMicrotask(() => {
        if (!cancelled) setText(format(to, decimals, prefix, suffix));
      });
      return () => {
        cancelled = true;
      };
    }
    const controls = animate(0, to, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setText(format(v, decimals, prefix, suffix)),
    });
    return () => controls.stop();
  }, [inView, reduce, to, decimals, prefix, suffix, duration]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}

function format(v: number, decimals: number, prefix: string, suffix: string) {
  return (
    prefix +
    v.toLocaleString("en-BD", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) +
    suffix
  );
}
