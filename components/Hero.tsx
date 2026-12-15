"use client";

import { ArrowRight, CircleCheck, Heart, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const slides = [
  {
    title: "Personalized Care for Your Loved Ones",
    subtitle: "Professional and compassionate caregiving services",
    description:
      "Trusted care for babies, elderly, and sick family members across Bangladesh",
    image:
      "https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?w=1920&h=1080&fit=crop&q=80",
  },
  {
    title: "Experienced Caregivers You Can Trust",
    subtitle: "Verified professionals dedicated to quality care",
    description:
      "Background-checked caregivers providing compassionate support 24/7",
    image:
      "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?w=1920&h=1080&fit=crop&q=80",
  },
  {
    title: "Book Care Services in Minutes",
    subtitle: "Easy online booking with flexible pricing",
    description: "Hourly or daily rates to fit your needs and budget",
    image:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=1920&h=1080&fit=crop&q=80",
  },
];

const stats = [
  { icon: Users, value: "500+", label: "Happy Families" },
  { icon: CircleCheck, value: "50+", label: "Verified Caregivers" },
  { icon: Heart, value: "98%", label: "Satisfaction Rate" },
];

export default function Hero() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(
      () => setActive((prev) => (prev + 1) % slides.length),
      5000,
    );
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative">
      <div className="relative h-[600px] overflow-hidden lg:h-[700px]">
        {slides.map((slide, index) => (
          <div
            key={slide.title}
            aria-hidden={index !== active}
            className={`absolute inset-0 flex min-h-[600px] items-center justify-center bg-cover bg-center transition-opacity duration-700 lg:min-h-[700px] ${
              index === active ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/60 to-black/70"></div>

            <div className="container relative z-10 mx-auto px-4">
              <div className="mx-auto max-w-4xl text-center">
                <div className="mb-4 inline-block rounded-full bg-[#C92C5C] px-6 py-2.5 font-semibold text-white shadow-2xl">
                  {slide.subtitle}
                </div>

                <h1 className="mb-6 font-serif text-4xl leading-tight font-bold text-white drop-shadow-2xl md:text-5xl lg:text-6xl">
                  {slide.title}
                </h1>

                <p className="mx-auto mb-8 max-w-2xl text-lg font-medium text-white drop-shadow-lg md:text-xl">
                  {slide.description}
                </p>

                <Link
                  href="/services"
                  className="inline-flex gap-2 rounded-lg bg-[#C92C5C] px-8 py-4 font-semibold text-white shadow-2xl transition-all hover:scale-105 hover:bg-[#A82349] hover:shadow-lg"
                >
                  Find Care Services
                  <ArrowRight />
                </Link>
              </div>
            </div>
          </div>
        ))}

        <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              aria-label={`Show slide ${index + 1}: ${slide.title}`}
              aria-current={index === active}
              onClick={() => setActive(index)}
              className={`h-2.5 rounded-full transition-all ${
                index === active ? "w-8 bg-white" : "w-2.5 bg-white/50"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="bg-white py-12">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="mb-4 flex justify-center">
                  <stat.icon className="h-12 w-12 text-[#C92C5C]" />
                </div>
                <div className="mb-2 text-4xl font-bold text-[#C92C5C]">
                  {stat.value}
                </div>
                <div className="text-sm opacity-70">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
