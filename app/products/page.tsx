"use client";

import { useState, useMemo, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { categories as defaultCategories } from "@/data/mockData";
import { Category } from "@/types/store";
import { useProductStore } from "@/store/useProductStore";
import { ProductCard } from "@/components/storefront/ProductCard";
import { isCategorySlugMatch, matchesCategory } from "@/lib/categoryMatching";
import {
  SlidersHorizontal,
  X,
  Search,
  ArrowDown,
  ChevronDown,
} from "lucide-react";

const BATCH_SIZE = 12;

function ProductCatalogContent() {
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category");
  const initialSearch = searchParams.get("search") || "";

  const products = useProductStore((s) => s.products);
  const fetchProducts = useProductStore((s) => s.fetchProducts);
  const hasLoaded = useProductStore((s) => s.hasLoaded);
  const [categoryList, setCategoryList] = useState<Category[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("daneen_categories");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch (e) {}
    }
    return defaultCategories;
  });

  // Sync with catalog on mount
  useEffect(() => {
    fetchProducts(true);
    fetch("/api/categories?fresh=true", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategoryList(data);
          try {
            sessionStorage.setItem("daneen_categories", JSON.stringify(data));
          } catch (e) {}
        }
      })
      .catch(() => {});
  }, [fetchProducts]);

  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    if (urlCategory) return urlCategory;
    if (typeof window !== "undefined") {
      try {
        const saved = sessionStorage.getItem("gleamnest_browsed_category");
        if (saved && saved !== "all") return saved;
      } catch (e) {}
    }
    return "all";
  });
  const [selectedColor, setSelectedColor] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>(initialSearch);
  const [priceRange, setPriceRange] = useState<string>("all");
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [visibleCount, setVisibleCount] = useState<number>(BATCH_SIZE);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const [sortMenuOpen, setSortMenuOpen] = useState<boolean>(false);

  // Sentinel ref for infinite scroll
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Sync category with URL searchParams & sessionStorage
  const handleSelectCategory = (slug: string) => {
    setSelectedCategory(slug);
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("gleamnest_browsed_category", slug);
      } catch (e) {}

      // Keep URL address bar in sync without a full page reload or scroll reset
      const url = new URL(window.location.href);
      if (slug === "all") {
        url.searchParams.delete("category");
      } else {
        url.searchParams.set("category", slug);
      }
      window.history.replaceState(null, "", url.toString());
    }
  };

  // Reset batch count when filters change
  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [selectedCategory, selectedColor, selectedType, selectedSize, searchTerm, priceRange, inStockOnly, sortBy]);

  // Sync category when browser back / forward buttons change urlCategory
  useEffect(() => {
    if (urlCategory) {
      setSelectedCategory(urlCategory);
      try {
        sessionStorage.setItem("gleamnest_browsed_category", urlCategory);
      } catch (e) {}
    } else if (urlCategory === null && typeof window !== "undefined") {
      // If returning back to /products without query param, restore last browsed category
      try {
        const saved = sessionStorage.getItem("gleamnest_browsed_category");
        if (saved && saved !== "all" && window.history.state) {
          setSelectedCategory(saved);
          return;
        }
      } catch (e) {}
      setSelectedCategory("all");
    }
  }, [urlCategory]);

  // Restore scroll position when returning from product detail page
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const savedY = sessionStorage.getItem("gleamnest_catalog_scroll_y");
        if (savedY) {
          const y = parseInt(savedY, 10);
          if (!isNaN(y) && y > 0) {
            setTimeout(() => {
              window.scrollTo({ top: y, behavior: "instant" });
              sessionStorage.removeItem("gleamnest_catalog_scroll_y");
            }, 80);
          }
        }
      } catch (e) {}
    }
  }, [hasLoaded]);

  // Extract unique colors and clothing types from catalog
  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) => {
      p.colors?.forEach((c) => {
        if (c.name && !map.has(c.name)) map.set(c.name, c.hex || "#ccc");
      });
    });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const availableTypes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.subcategory) set.add(p.subcategory);
    });
    return Array.from(set).sort();
  }, [products]);

  const availableSizes = useMemo(() => {
    const order = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"];
    const set = new Set<string>();
    products.forEach((p) => {
      p.variantAttributes
        ?.find((a) => a.name.toLowerCase() === "size")
        ?.options.forEach((s) => set.add(s));
    });
    return Array.from(set).sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [products]);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Category / Collection filter
        if (selectedCategory !== "all") {
          if (!matchesCategory(p, selectedCategory)) {
            return false;
          }
        }

        // Clothing Type filter (subcategory)
        if (selectedType !== "all") {
          if ((p.subcategory || "").toLowerCase() !== selectedType.toLowerCase()) {
            return false;
          }
        }

        // Color filter
        if (selectedColor !== "all") {
          const hasColor =
            p.colors?.some((c) => c.name.toLowerCase() === selectedColor.toLowerCase()) ||
            p.variantAttributes?.some(
              (attr) =>
                attr.name.toLowerCase() === "color" &&
                attr.options.some((opt) => opt.toLowerCase() === selectedColor.toLowerCase())
            );
          if (!hasColor) return false;
        }

        // Size filter
        if (selectedSize !== "all") {
          const hasSize = p.variantAttributes?.some(
            (attr) =>
              attr.name.toLowerCase() === "size" &&
              attr.options.some((opt) => opt.toLowerCase() === selectedSize.toLowerCase())
          );
          if (!hasSize) return false;
        }

        // Search filter
        if (searchTerm.trim()) {
          const query = searchTerm.toLowerCase();
          const matchTitle = p.title.toLowerCase().includes(query);
          const matchDesc = p.description.toLowerCase().includes(query);
          const matchCategory = p.category.toLowerCase().includes(query);
          const matchTags = p.tags.some((t) => t.toLowerCase().includes(query));
          if (!matchTitle && !matchDesc && !matchCategory && !matchTags) return false;
        }

        // Price filter
        const currentPrice = p.salePrice || p.price;
        if (priceRange === "under200" && currentPrice >= 200) return false;
        if (priceRange === "200to350" && (currentPrice < 200 || currentPrice > 350)) return false;
        if (priceRange === "over350" && currentPrice <= 350) return false;

        // In Stock filter
        if (inStockOnly && (!p.inStock || p.stockCount === 0)) return false;

        return true;
      })
      .sort((a, b) => {
        const priceA = a.salePrice || a.price;
        const priceB = b.salePrice || b.price;

        if (sortBy === "price-asc") return priceA - priceB;
        if (sortBy === "price-desc") return priceB - priceA;
        if (sortBy === "rating") return b.rating - a.rating;

        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;

        if (sortBy === "newest") {
          if (timeB !== timeA) return timeB - timeA;
          return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
        }

        // Default "featured":
        // 1. Newly created pieces from recent days always surface at the top
        const isRecentA = timeA > Date.now() - 14 * 86400 * 1000;
        const isRecentB = timeB > Date.now() - 14 * 86400 * 1000;
        if (isRecentA && !isRecentB) return -1;
        if (!isRecentA && isRecentB) return 1;
        if (isRecentA && isRecentB && timeB !== timeA) return timeB - timeA;

        // 2. Signature Couture items and Featured items rank next
        const scoreA = (a.inSignatureCouture ? 3 : 0) + (a.featured ? 2 : 0) + (a.isBestSeller ? 1 : 0);
        const scoreB = (b.inSignatureCouture ? 3 : 0) + (b.featured ? 2 : 0) + (b.isBestSeller ? 1 : 0);
        if (scoreB !== scoreA) return scoreB - scoreA;

        // 3. Tie-break by newest creation timestamp
        if (timeB !== timeA) return timeB - timeA;
        return 0;
      });
  }, [products, selectedCategory, selectedColor, selectedType, selectedSize, searchTerm, priceRange, inStockOnly, sortBy]);

  const displayedProducts = useMemo(() => {
    return filteredProducts.slice(0, visibleCount);
  }, [filteredProducts, visibleCount]);

  // Auto-load next batch when scrolling down to sentinel
  useEffect(() => {
    if (!sentinelRef.current) return;
    if (visibleCount >= filteredProducts.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredProducts.length));
        }
      },
      { rootMargin: "250px" }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [visibleCount, filteredProducts.length]);

  const loadMoreRows = () => {
    setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredProducts.length));
  };

  const resetFilters = () => {
    handleSelectCategory("all");
    setSelectedColor("all");
    setSelectedType("all");
    setSelectedSize("all");
    setSearchTerm("");
    setPriceRange("all");
    setInStockOnly(false);
    setSortBy("featured");
    setVisibleCount(BATCH_SIZE);
  };

  const hasActiveFilters =
    selectedCategory !== "all" ||
    selectedColor !== "all" ||
    selectedType !== "all" ||
    selectedSize !== "all" ||
    searchTerm !== "" ||
    priceRange !== "all" ||
    inStockOnly;

  const sortedCategoryList = useMemo(() => {
    return [...categoryList].sort((a, b) => {
      const orderA = typeof a.order === "number" ? a.order : 999;
      const orderB = typeof b.order === "number" ? b.order : 999;
      if (orderA !== orderB) return orderA - orderB;
      return (a.name || "").localeCompare(b.name || "");
    });
  }, [categoryList]);

  const currentCategoryName = useMemo(() => {
    if (selectedCategory === "all") return "All Pieces";
    const found = categoryList.find((c) => isCategorySlugMatch(c.slug, selectedCategory));
    if (found) return found.name.replace(/\s*Collection/gi, "").trim();
    return selectedCategory
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }, [selectedCategory, categoryList]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
      {/* 1. Category Header & Count */}
      <div className="space-y-1">
        <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[#1A3122]">
          {currentCategoryName}
        </h1>
        <p className="text-xs sm:text-sm text-[#7A8060] tabular-nums">
          {filteredProducts.length} pieces
        </p>
      </div>

      {/* 2. Collection Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-4 px-4 sm:mx-0 sm:px-0">
        <button
          onClick={() => handleSelectCategory("all")}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
            selectedCategory === "all"
              ? "bg-[#1A3122] text-[#EEDCC5]"
              : "bg-[#FAF7F2] hover:bg-[#EEDCC5]/50 text-[#1A3122]/80 border border-[#1A3122]/12"
          }`}
        >
          All pieces
        </button>

        {sortedCategoryList.map((cat) => {
          const isActive = isCategorySlugMatch(cat.slug, selectedCategory);
          return (
            <button
              key={cat.id || cat.slug}
              onClick={() => handleSelectCategory(cat.slug)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-[#1A3122] text-[#EEDCC5]"
                  : "bg-[#FAF7F2] hover:bg-[#EEDCC5]/50 text-[#1A3122]/80 border border-[#1A3122]/12"
              }`}
            >
              {cat.name.replace(/\s*Collection/gi, "").trim()}
            </button>
          );
        })}
      </div>

      {/* 2b. Clean Filter & Sort Toolbar */}
      <div className="flex items-center justify-between gap-3 pt-1 pb-2 border-b border-[#1A3122]/10">
        <button
          type="button"
          onClick={() => setFilterDrawerOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FAF7F2] border border-[#1A3122]/15 text-xs sm:text-sm font-medium text-[#1A3122] hover:bg-[#EEDCC5]/40 transition-colors"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#7A8060]" strokeWidth={1.5} />
          <span>Filter</span>
          {[selectedType !== "all", selectedSize !== "all", selectedColor !== "all", inStockOnly].filter(Boolean).length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#1A3122] text-[#EEDCC5] text-[10px] tabular-nums">
              {[selectedType !== "all", selectedSize !== "all", selectedColor !== "all", inStockOnly].filter(Boolean).length}
            </span>
          )}
        </button>

        {/* Sort By Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setSortMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FAF7F2] border border-[#1A3122]/15 text-xs sm:text-sm font-medium text-[#1A3122] hover:bg-[#EEDCC5]/40 transition-colors"
          >
            <span>
              Sort:{" "}
              {sortBy === "featured"
                ? "Featured"
                : sortBy === "newest"
                ? "Newest"
                : sortBy === "price-asc"
                ? "Price: Low to High"
                : sortBy === "price-desc"
                ? "Price: High to Low"
                : "Top Rated"}
            </span>
            <ChevronDown className="w-4 h-4 text-[#7A8060]" strokeWidth={1.5} />
          </button>

          {sortMenuOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-48 bg-[#FAF7F2] border border-[#1A3122]/15 rounded-xl shadow-lg py-1.5 z-30">
              {[
                { id: "featured", label: "Featured" },
                { id: "newest", label: "Newest" },
                { id: "price-asc", label: "Price: Low to High" },
                { id: "price-desc", label: "Price: High to Low" },
                { id: "rating", label: "Top Rated" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSortBy(opt.id);
                    setSortMenuOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-xs transition-colors ${
                    sortBy === opt.id
                      ? "bg-[#1A3122] text-[#EEDCC5] font-medium"
                      : "text-[#1A3122] hover:bg-[#EEDCC5]/40"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Active Filter Chips */}
      {(selectedType !== "all" || selectedSize !== "all" || selectedColor !== "all" || inStockOnly) && (
        <div className="flex flex-wrap items-center gap-2">
          {selectedType !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedType("all")}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3122]/8 text-[#1A3122] text-xs font-medium hover:bg-[#1A3122]/15"
            >
              <span>Type: {selectedType}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {selectedSize !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedSize("all")}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3122]/8 text-[#1A3122] text-xs font-medium hover:bg-[#1A3122]/15"
            >
              <span>Size: {selectedSize}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {selectedColor !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedColor("all")}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3122]/8 text-[#1A3122] text-xs font-medium hover:bg-[#1A3122]/15"
            >
              <span>Color: {selectedColor}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {inStockOnly && (
            <button
              type="button"
              onClick={() => setInStockOnly(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3122]/8 text-[#1A3122] text-xs font-medium hover:bg-[#1A3122]/15"
            >
              <span>In stock only</span>
              <X className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs text-[#7A8060] hover:text-[#1A3122] underline ml-1"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Filter Drawer / Modal */}
      {filterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#1A3122]/35 backdrop-blur-xs"
            onClick={() => setFilterDrawerOpen(false)}
          />
          <div className="relative w-full max-w-sm bg-[#FAF7F2] text-[#1A3122] h-full shadow-2xl flex flex-col justify-between p-6 z-10 border-l border-[#DDD5C7] overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#DDD5C7]">
                <h2 className="text-base font-medium text-[#1A3122]">Filter</h2>
                <button
                  type="button"
                  onClick={() => setFilterDrawerOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-[#1A3122]/8"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {availableTypes.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-medium text-[#7A8060] block">Type</span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedType("all")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        selectedType === "all"
                          ? "bg-[#1A3122] text-[#EEDCC5]"
                          : "bg-[#F4EFE6] text-[#1A3122] border border-[#DDD5C7]"
                      }`}
                    >
                      All
                    </button>
                    {availableTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setSelectedType(type)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          selectedType === type
                            ? "bg-[#1A3122] text-[#EEDCC5]"
                            : "bg-[#F4EFE6] text-[#1A3122] border border-[#DDD5C7]"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {availableSizes.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-medium text-[#7A8060] block">Size</span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedSize("all")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        selectedSize === "all"
                          ? "bg-[#1A3122] text-[#EEDCC5]"
                          : "bg-[#F4EFE6] text-[#1A3122] border border-[#DDD5C7]"
                      }`}
                    >
                      All
                    </button>
                    {availableSizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          selectedSize === sz
                            ? "bg-[#1A3122] text-[#EEDCC5]"
                            : "bg-[#F4EFE6] text-[#1A3122] border border-[#DDD5C7]"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {availableColors.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-medium text-[#7A8060] block">Color</span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedColor("all")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        selectedColor === "all"
                          ? "bg-[#1A3122] text-[#EEDCC5]"
                          : "bg-[#F4EFE6] text-[#1A3122] border border-[#DDD5C7]"
                      }`}
                    >
                      All
                    </button>
                    {availableColors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          selectedColor === c.name
                            ? "bg-[#1A3122] text-[#EEDCC5]"
                            : "bg-[#F4EFE6] text-[#1A3122] border border-[#DDD5C7]"
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <label className="flex items-center gap-2.5 text-xs font-medium text-[#1A3122] cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded border-[#DDD5C7]"
                />
                <span>In stock only</span>
              </label>
            </div>

            <div className="pt-4 border-t border-[#DDD5C7] grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={resetFilters}
                className="py-2.5 rounded-xl border border-[#DDD5C7] text-xs font-medium text-[#1A3122] hover:bg-[#F4EFE6]"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                className="py-2.5 rounded-xl bg-[#1A3122] text-[#EEDCC5] text-xs font-medium hover:bg-[#132419]"
              >
                View ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Search Bar & Filters/Sort Toolbar (Exact Reference Style) */}
      <div className="flex items-center justify-between gap-3 pt-1 pb-2 border-b border-stone-200/60">
        {/* Minimal Search Input */}
        <div className="relative flex-1 max-w-xs sm:max-w-sm">
          <Search className="w-4 h-4 absolute left-0 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search jewelry..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-6 pr-6 py-1.5 text-xs sm:text-sm bg-transparent placeholder:text-stone-400 text-stone-800 outline-none"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-0 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Clear Filters & Filters & Sort Action Button */}
        <div className="flex items-center gap-3">
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-[#C2A265] hover:text-[#7A8060] underline text-xs font-medium transition-colors"
            >
              Clear Filters
            </button>
          )}

          <button
            onClick={() => setFilterDrawerOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              filterDrawerOpen || hasActiveFilters
                ? "bg-[#2B2725] text-white shadow-xs"
                : "bg-white border border-stone-200/80 text-stone-700 hover:bg-stone-50 shadow-2xs"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters &amp; Sort</span>
          </button>
        </div>
      </div>

      {/* Expandable Filter & Sort Controls */}
      {filterDrawerOpen && (
        <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-sm space-y-4 animate-in fade-in-0 duration-200">
          <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-800">
              Filters &amp; Sort
            </h4>
            <button
              onClick={() => setFilterDrawerOpen(false)}
              className="p-1 rounded-md text-stone-400 hover:text-stone-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Sort */}
            <div>
              <label className="text-[11px] font-medium text-stone-500 uppercase tracking-wider block mb-1.5">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-stone-400 cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>

            {/* Price Range */}
            <div>
              <label className="text-[11px] font-medium text-stone-500 uppercase tracking-wider block mb-1.5">
                Price
              </label>
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-stone-400 cursor-pointer"
              >
                <option value="all">All Prices</option>
                <option value="under200">Under ₹200</option>
                <option value="200to350">₹200 to ₹350</option>
                <option value="over350">Over ₹350</option>
              </select>
            </div>

            {/* In Stock Only */}
            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2 p-2 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer text-xs font-medium text-stone-800 hover:bg-stone-100 transition-colors">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[#2B2725] rounded"
                />
                <span>In Stock Only</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* 4. Product Grid: 2 Columns on Mobile (Exact Match to Uploaded Screenshot) */}
      {!hasLoaded && products.length === 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:gap-6 py-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="aspect-square rounded-2xl bg-stone-200/60 animate-pulse border border-stone-200/40"
            />
          ))}
        </div>
      ) : displayedProducts.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-dashed border-stone-200 bg-white p-8 space-y-4">
          <div className="w-12 h-12 rounded-full bg-stone-100 mx-auto flex items-center justify-center text-stone-400">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-medium text-stone-800">No pieces match your filters</h3>
            <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
              Try choosing another category or clearing your search term.
            </p>
          </div>
          <button
            onClick={resetFilters}
            className="px-5 py-2 rounded-xl bg-[#2B2725] text-white text-xs font-medium hover:bg-black transition-colors"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:gap-6">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* 5. Infinite Scroll Sentinel & Batch Control */}
          {visibleCount < filteredProducts.length ? (
            <div className="pt-4 pb-8 flex flex-col items-center justify-center space-y-3">
              <div ref={sentinelRef} className="h-4 w-full pointer-events-none" />

              <div className="text-xs text-stone-400 font-medium">
                Showing {displayedProducts.length} of {filteredProducts.length} pieces
              </div>

              {/* Progress bar */}
              <div className="w-40 h-1 bg-stone-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2B2725] transition-all duration-300 rounded-full"
                  style={{
                    width: `${Math.min(100, (displayedProducts.length / filteredProducts.length) * 100)}%`,
                  }}
                />
              </div>

              <button
                onClick={loadMoreRows}
                className="mt-2 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white border border-stone-200 hover:bg-stone-50 text-stone-800 text-xs font-medium shadow-2xs transition-all hover:scale-[1.02] active:scale-98"
              >
                <span>Load More Pieces</span>
                <ArrowDown className="w-3.5 h-3.5 text-stone-600" />
              </button>
            </div>
          ) : (
            <div className="py-8 text-center border-t border-stone-200/50 text-xs text-stone-400">
              You&apos;ve viewed all {filteredProducts.length} pieces
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ProductCatalogPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12 text-center text-xs text-stone-400">Loading collection...</div>}>
      <ProductCatalogContent />
    </Suspense>
  );
}
