"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useProductStore } from "@/store/useProductStore";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ScrollReveal } from "@/components/common/ScrollReveal";
import { ArrowRight, Sparkles, Flame, Award } from "lucide-react";
import { Product } from "@/types/store";

export function FeaturedProductsGrid() {
  const products = useProductStore((s) => s.products);
  const fetchProducts = useProductStore((s) => s.fetchProducts);
  const hasLoaded = useProductStore((s) => s.hasLoaded);
  const signatureCoutureIds = useProductStore((s) => s.signatureCoutureIds);
  const fetchSignatureCouture = useProductStore((s) => s.fetchSignatureCouture);

  const [activeTab, setActiveTab] = useState<"all" | "featured" | "bestseller">("all");

  useEffect(() => {
    fetchProducts();
    fetchSignatureCouture();
  }, [fetchProducts, fetchSignatureCouture]);

  // Sort and filter to exactly 6 products (3*2 grid) honoring admin's selected Signature Couture items
  const displayProducts = useMemo(() => {
    if (!Array.isArray(products) || products.length === 0) return [];

    // 1. If admin has curated specific items for Signature Couture:
    if (signatureCoutureIds && signatureCoutureIds.length > 0) {
      const curated = signatureCoutureIds
        .map((id) => products.find((p) => p.id === id || p.slug === id))
        .filter(Boolean) as Product[];

      if (curated.length > 0) {
        if (activeTab === "featured") {
          const feat = curated.filter((p) => p.featured);
          const rest = curated.filter((p) => !p.featured);
          const combined = [...feat, ...rest];
          if (combined.length < 6) {
            const backfill = products.filter((p) => !signatureCoutureIds.includes(p.id) && p.featured);
            return [...combined, ...backfill].slice(0, 6);
          }
          return combined.slice(0, 6);
        }

        if (activeTab === "bestseller") {
          const bs = curated.filter((p) => p.isBestSeller);
          const rest = curated.filter((p) => !p.isBestSeller);
          const combined = [...bs, ...rest];
          if (combined.length < 6) {
            const backfill = products.filter((p) => !signatureCoutureIds.includes(p.id) && p.isBestSeller);
            return [...combined, ...backfill].slice(0, 6);
          }
          return combined.slice(0, 6);
        }

        // Tab "all": show curated items in exact selected order
        if (curated.length < 6) {
          const backfill = products.filter((p) => !signatureCoutureIds.includes(p.id));
          return [...curated, ...backfill].slice(0, 6);
        }
        return curated.slice(0, 6);
      }
    }

    // 2. Alternatively check items marked with inSignatureCouture flag
    const marked = products.filter((p) => p.inSignatureCouture);
    if (marked.length >= 6) {
      if (activeTab === "featured") {
        return [...marked.filter((p) => p.featured), ...marked.filter((p) => !p.featured)].slice(0, 6);
      }
      if (activeTab === "bestseller") {
        return [...marked.filter((p) => p.isBestSeller), ...marked.filter((p) => !p.isBestSeller)].slice(0, 6);
      }
      return marked.slice(0, 6);
    }

    if (activeTab === "featured") {
      const featured = products.filter((p) => p.featured);
      const backfill = products.filter((p) => !p.featured);
      return [...featured, ...backfill].slice(0, 6);
    }

    if (activeTab === "bestseller") {
      const bestSellers = products.filter((p) => p.isBestSeller);
      const backfill = products.filter((p) => !p.isBestSeller);
      return [...bestSellers, ...backfill].slice(0, 6);
    }

    // Default "all": Rank products so that Featured and Best Sellers appear first
    const ranked = [...products].sort((a, b) => {
      const scoreA = (a.inSignatureCouture ? 3 : 0) + (a.featured ? 2 : 0) + (a.isBestSeller ? 1 : 0);
      const scoreB = (b.inSignatureCouture ? 3 : 0) + (b.featured ? 2 : 0) + (b.isBestSeller ? 1 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
      return 0;
    });

    return ranked.slice(0, 6);
  }, [products, signatureCoutureIds, activeTab]);

  return (
    <section id="featured-products" className="w-full py-12 sm:py-16 md:py-20 bg-[#F4EFE6] border-b border-[#DDD5C7]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* Section Header */}
        <ScrollReveal variant="fade-up">
          <div className="text-center space-y-1.5 max-w-2xl mx-auto">
            <span className="text-xs text-[#7A8060] font-medium block">
              Curated pieces
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[#1A3122]">
              Featured &amp; Best Sellers
            </h2>
          </div>
        </ScrollReveal>

        {/* Filter Tabs */}
        <ScrollReveal variant="fade-up" delay={100}>
          <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
            <button
              onClick={() => setActiveTab("all")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
                activeTab === "all"
                  ? "bg-[#1A3122] text-[#EEDCC5] border border-[#1A3122]"
                  : "bg-[#FAF7F2] text-[#1A3122]/75 hover:text-[#1A3122] border border-[#1A3122]/12"
              }`}
            >
              <Award className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>All top picks</span>
            </button>

            <button
              onClick={() => setActiveTab("featured")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
                activeTab === "featured"
                  ? "bg-[#1A3122] text-[#EEDCC5] border border-[#1A3122]"
                  : "bg-[#FAF7F2] text-[#1A3122]/75 hover:text-[#1A3122] border border-[#1A3122]/12"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Featured</span>
            </button>

            <button
              onClick={() => setActiveTab("bestseller")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
                activeTab === "bestseller"
                  ? "bg-[#1A3122] text-[#EEDCC5] border border-[#1A3122]"
                  : "bg-[#FAF7F2] text-[#1A3122]/75 hover:text-[#1A3122] border border-[#1A3122]/12"
              }`}
            >
              <Flame className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Best sellers</span>
            </button>
          </div>
        </ScrollReveal>

        {/* 3 * 2 Product Grid (Exactly 6 Products) */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-5 md:gap-6">
          {displayProducts.map((product, idx) => (
            <ScrollReveal
              key={product.id || product.slug || idx}
              delay={idx * 50}
              variant="fade-up"
              className="h-full"
            >
              <ProductCard product={product} />
            </ScrollReveal>
          ))}
        </div>

        {/* Bottom CTA to view all products */}
        <ScrollReveal variant="fade-up" delay={200}>
          <div className="text-center pt-2 sm:pt-4">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1A3122] text-[#EEDCC5] hover:bg-[#132419] font-medium text-sm transition-colors"
            >
              <span>Explore all pieces {products.length > 0 ? `(${products.length})` : ""}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
