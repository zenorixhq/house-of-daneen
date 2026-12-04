"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function HeroEditorial() {
  return (
    <section className="relative w-full min-h-screen min-h-[100dvh] flex items-center justify-center overflow-hidden bg-[#F4EFE6]">
      {/* 1. Clean textured cream background with subtle shadow drift */}
      <img
        src="/images/hero-bg.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none animate-shadow-drift"
      />

      {/* 1b. Subtle moving dappled botanical shadow overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none animate-shadow-overlay opacity-25 mix-blend-multiply"
        style={{
          background:
            "radial-gradient(ellipse at 18% 22%, rgba(92,82,66,0.22) 0%, transparent 48%), radial-gradient(ellipse at 82% 78%, rgba(92,82,66,0.22) 0%, transparent 50%)",
        }}
      />

      {/* 2. Top-Left Botanical Branch Prop */}
      <img
        src="/images/branch-top-left.png"
        alt=""
        aria-hidden="true"
        className="absolute top-0 left-0 w-56 sm:w-72 md:w-96 lg:w-[30rem] h-auto object-contain pointer-events-none select-none animate-sway-tl drop-shadow-[4px_8px_12px_rgba(60,50,35,0.12)]"
      />

      {/* 3. Bottom-Right Botanical Branch Prop */}
      <img
        src="/images/branch-bottom-right.png"
        alt=""
        aria-hidden="true"
        className="absolute bottom-0 right-0 w-60 sm:w-80 md:w-[27rem] lg:w-[34rem] h-auto object-contain pointer-events-none select-none animate-sway-br drop-shadow-[-4px_8px_12px_rgba(60,50,35,0.12)]"
      />

      {/* 4. Exact Client Moodboard Logo & CTA */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 pt-12 pb-8 max-w-2xl mx-auto">
        <img
          src="/images/daneen-logo-dark.png"
          alt="House of Daneen — Clothing, Fabrics, Accessories"
          className="w-[290px] sm:w-[440px] md:w-[540px] h-auto object-contain select-none"
        />

        <Link
          href="/products"
          className="mt-7 sm:mt-9 inline-flex items-center gap-2.5 bg-[#1A3122] hover:bg-[#132419] text-[#EEDCC5] text-xs sm:text-sm font-medium tracking-[0.12em] px-8 py-3.5 rounded-full shadow-md transition-all duration-300 hover:scale-[1.02]"
        >
          <span>Shop Now</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
