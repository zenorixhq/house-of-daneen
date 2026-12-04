"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { categories as initialCategories } from "@/data/mockData";
import { Category } from "@/types/store";
import { HeroEditorial } from "@/components/storefront/HeroEditorial";
import { FeaturedProductsGrid } from "@/components/storefront/FeaturedProductsGrid";
import { CustomerReviewsWithVideos } from "@/components/storefront/CustomerReviewsWithVideos";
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
            <div className="text-center space-y-2">
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.25em] text-[#5C6B57] font-semibold block">
                CURATED COLLECTIONS
              </span>
              <h2 className="font-editorial text-3xl sm:text-5xl font-normal tracking-tight text-[#1F301E]">
                Shop by Collection
              </h2>
              <div className="w-12 h-0.5 bg-[#8FA37E] mx-auto mt-2 rounded-full" />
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
                  className="group relative block aspect-[4/5] rounded-2xl overflow-hidden border border-[#DDD5C7] shadow-sm bg-[#FAF7F2] hover:-translate-y-1.5 hover:shadow-[0_16px_36px_rgba(31,48,30,0.16)] transition-all duration-500 ease-out"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading={idx < 4 ? "eager" : "lazy"}
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#131E12]/90 via-[#131E12]/35 to-transparent flex flex-col justify-end p-3.5 sm:p-4 md:p-5 text-white transition-opacity duration-300">
                    {idx === 0 && (
                      <div className="flex items-center justify-between mb-1 sm:mb-1.5">
                        <span className="text-xs text-[#E2EAD8] font-semibold tracking-wider uppercase drop-shadow">
                          Featured
                        </span>
                        <span className="text-[10px] sm:text-xs font-bold bg-[#1F301E] text-[#F4EFE6] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                          New
                        </span>
                      </div>
                    )}
                    <h3 className="font-editorial text-lg xs:text-xl sm:text-2xl md:text-[1.65rem] font-bold tracking-wide text-white group-hover:text-[#E2EAD8] transition-colors leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] mt-0.5">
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

      {/* 4. In Their Words: Customer Feedback Screenshots & Video Reels */}
      <ScrollReveal variant="fade-up">
        <CustomerReviewsWithVideos />
      </ScrollReveal>

      {/* 6. Follow The House (Instagram Video Reels) */}
      <ScrollReveal variant="fade-up">
        <InstagramReelSection />
      </ScrollReveal>
    </div>
  );
}
