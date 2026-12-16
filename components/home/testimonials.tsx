"use client";

import { Star } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { PublicReview } from "@/lib/caregivers/public";
import { Reveal } from "@/components/motion/reveal";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

export function Testimonials({ reviewsData }: { reviewsData: PublicReview[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setIndex(api.selectedScrollSnap());
    api.on("select", onSelect);
    onSelect();
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  useEffect(() => {
    if (!api || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => api.scrollNext(), 6000);
    return () => clearInterval(id);
  }, [api, paused]);

  if (reviewsData.length === 0) return null;

  return (
    <section aria-label="Family stories" className="bg-accent-soft/50 py-14 md:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">
            Family stories
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-ink md:text-4xl">
            Hear from our happy families
          </h2>
        </Reveal>

        <Reveal className="mt-12">
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <div className="md:px-12">
            <Carousel
              setApi={setApi}
              opts={{ loop: true, align: "start" }}
              aria-label="Testimonials carousel"
            >
              <CarouselContent>
                {reviewsData.map((review) => (
                  <CarouselItem key={review.id} className="md:basis-1/2 lg:basis-1/3">
                    <figure className="flex h-full flex-col rounded-xl border border-border bg-surface p-6 shadow-sm">
                      <span role="img" className="flex gap-1 text-warning" aria-label={`Rated ${review.rating} out of 5`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              "size-4",
                              i < Math.round(review.rating)
                                ? "fill-current"
                                : "text-ink-muted/40",
                            )}
                          />
                        ))}
                      </span>
                      <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ink">
                        “{review.review}”
                      </blockquote>
                      <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                        <span className="relative size-11 shrink-0 overflow-hidden rounded-full">
                          <Image
                            src={review.photoURL}
                            alt={review.userName}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-ink">
                            {review.userName}
                          </span>
                          <span className="block text-xs text-ink-muted">
                            {review.serviceType}{review.caregiverName ? ` · ${review.caregiverName}` : ""}
                          </span>
                        </span>
                      </figcaption>
                    </figure>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="hidden lg:flex" />
              <CarouselNext className="hidden lg:flex" />
            </Carousel>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-x-1">
              {reviewsData.map((review, i) => (
                <button
                  key={review.id}
                  type="button"
                  onClick={() => api?.scrollTo(i)}
                  aria-label={`Go to testimonial ${i + 1}`}
                  aria-current={i === index}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-full"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-2.5 rounded-full transition-all duration-300",
                      i === index ? "w-8 bg-primary" : "w-2.5 bg-primary/30 hover:bg-primary/60",
                    )}
                  />
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
