"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { categories as initialCategories } from "@/data/mockData";
import { Category } from "@/types/store";
import { HeroEditorial } from "@/components/storefront/HeroEditorial";
import { FeaturedProductsGrid } from "@/components/storefront/FeaturedProductsGrid";
import { InstagramReelSection } from "@/components/storefront/InstagramReelSection";
import { ScrollReveal } from "@/components/common/ScrollReveal";

const sortCats = (list: Category[]) =>
  [...list].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

export default function HomePage() {
  const [categoryItems, setCategoryItems] = useState<Category[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("daneen_categories");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return sortCats(parsed);
        }
      } catch (e) {}
    }
    return sortCats(initialCategories);
  });

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const sorted = sortCats(data);
          setCategoryItems(sorted);
          try {
            sessionStorage.setItem("daneen_categories", JSON.stringify(sorted));
          } catch (e) {}
        }
      })
      .catch((err) => console.error("Error fetching dynamic categories:", err));
  }, []);

  return (
    <div className="w-full bg-[#F4EFE6] overflow-x-clip">
      {/* 1. Hero Section (Full viewport window) */}
      <HeroEditorial />

      {/* 2. Curated Collections Grid */}
      <section id="categories" className="w-full py-12 sm:py-16 bg-[#F4EFE6] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <ScrollReveal variant="fade-up">
            <div className="text-center space-y-1.5">
              <span className="text-xs text-[#7A8060] font-medium block">
                Curated collections
              </span>
              <h2 className="font-editorial text-3xl sm:text-5xl font-normal tracking-tight text-[#1A3122]">
                Shop by Collection
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-5">
            {categoryItems.map((cat, idx) => (
              <ScrollReveal
                key={cat.id}
                delay={idx * 40}
                variant="fade-up"
                className="h-full"
              >
                <Link
                  href={`/products?category=${cat.slug}`}
                  className="group relative block aspect-[4/5] rounded-xl overflow-hidden border border-[#1A3122]/10 bg-[#FAF7F2] hover:shadow-md transition-all duration-300"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading={idx < 4 ? "eager" : "lazy"}
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A3122]/85 via-[#1A3122]/25 to-transparent flex flex-col justify-end p-4 text-white">
                    <h3 className="font-editorial text-lg sm:text-xl md:text-2xl font-medium tracking-normal text-[#F4EFE6] leading-tight">
                      {cat.name.replace(/\s*Collection/gi, "").trim()}
                    </h3>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Products: Featured & Best Sellers First (3*2 Products Grid) */}
      <FeaturedProductsGrid />

      {/* 4. In the House (Lookbook & Social Gallery) */}
      <ScrollReveal variant="fade-up">
        <InstagramReelSection />
      </ScrollReveal>
    </div>
  );
}
