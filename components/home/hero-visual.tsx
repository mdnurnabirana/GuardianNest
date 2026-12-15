"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { Star } from "lucide-react";

export function HeroVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 48]);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-lg lg:max-w-none">
      <motion.div style={{ y }} className="relative">
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl shadow-xl sm:aspect-[5/5]">
          <Image
            src="/images/hero-main.jpg"
            alt="GuardianNest caregiver smiling with an elderly woman at home"
            fill
            priority
            sizes="(min-width: 1024px) 560px, (min-width: 640px) 80vw, 100vw"
            className="scale-105 object-cover"
          />
        </div>

        <div className="absolute -bottom-6 -left-3 hidden w-44 overflow-hidden rounded-lg border-4 border-surface shadow-lg sm:block lg:-left-10">
          <div className="relative aspect-[4/3]">
            <Image
              src="/images/hero-secondary.jpg"
              alt="Caregiver reading a picture book with a toddler"
              fill
              sizes="176px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="absolute -top-4 -right-3 flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2.5 shadow-lg lg:-right-6">
          <span className="flex text-warning" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="size-3.5 fill-current" />
            ))}
          </span>
          <span className="text-sm font-semibold text-ink">
            4.9<span className="font-normal text-ink-muted">/5 family rating</span>
          </span>
        </div>
      </motion.div>
    </div>
  );
}
