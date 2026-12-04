"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Product } from "@/types/store";
import { useCartStore } from "@/store/useCartStore";
import { formatPrice, getProductPrices } from "@/lib/utils";
import { Heart, Check } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [isAdded, setIsAdded] = useState(false);
  const selectedCurrency = useCartStore((s) => s.selectedCurrency);
  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useCartStore((s) => s.toggleWishlist);
  const isStoreInWishlist = useCartStore((s) =>
    s.wishlist.includes(product.id) ||
    (product.slug ? s.wishlist.includes(product.slug) : false) ||
    s.wishlist.some(
      (id) =>
        Boolean(id) &&
        (id.toLowerCase() === product.id.toLowerCase() ||
          (product.slug && id.toLowerCase() === product.slug.toLowerCase()))
    )
  );

  // Optimistic state for 0ms instantaneous visual feedback on click
  const [optimisticWishlist, setOptimisticWishlist] = useState<boolean | null>(null);
  const isInWishlist = optimisticWishlist !== null ? optimisticWishlist : isStoreInWishlist;

  useEffect(() => {
    setOptimisticWishlist(null);
  }, [isStoreInWishlist]);

  const { regularPrice, salePrice, effectivePrice } = getProductPrices(
    product,
    selectedCurrency
  );

  const maxStock = product.inStock !== false ? (product.stockCount !== undefined ? product.stockCount : 10) : 0;
  const isOutOfStock = maxStock <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addItem(product, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nextVal = !isInWishlist;
    setOptimisticWishlist(nextVal);
    toggleWishlist(product.id);
  };

  const productUrl = `/products/${encodeURIComponent((product.slug || product.id || "").trim())}`;

  const displayImage =
    Array.isArray(product.images) && product.images.length > 0 && product.images[0]
      ? product.images[0]
      : typeof product.images === "string" && (product.images as string).trim()
      ? (product.images as string).trim()
      : "/images/collection-cotton-addict.jpg";

  return (
    <div className="group relative flex flex-col bg-transparent select-none touch-manipulation h-full">
      {/* 1. Stretched Link Overlay: 100% of card surface is a native prefetching anchor */}
      <Link
        href={productUrl}
        prefetch={true}
        onClick={() => {
          if (typeof window !== "undefined") {
            try {
              sessionStorage.setItem("gleamnest_catalog_scroll_y", String(window.scrollY));
            } catch (e) {}
          }
        }}
        className="absolute inset-0 z-10 focus:outline-hidden"
        aria-label={product.title}
      />

      {/* Product Image Container (pointer-events-none so click passes directly to stretched Link) */}
      <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#FAF8F5] border border-stone-200/50 shadow-2xs group-hover:shadow-md transition-shadow duration-300 pointer-events-none">
        <img
          src={displayImage}
          alt={product.title}
          loading="lazy"
          decoding="async"
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out ${
            isOutOfStock ? "opacity-70 grayscale-[25%]" : ""
          }`}
        />

        {/* Out of Stock Pill Badge */}
        {isOutOfStock && (
          <div className="absolute top-2.5 left-2.5 z-10">
            <span className="bg-stone-900/90 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider backdrop-blur-sm">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Floating Wishlist Heart Button - z-30 with pointer-events-auto sits above the Link */}
      <button
        type="button"
        onClick={handleWishlistToggle}
        aria-label={isInWishlist ? "Remove from Wishlist" : "Save to Wishlist"}
        className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/95 backdrop-blur-sm shadow-sm flex items-center justify-center transition-transform hover:scale-110 active:scale-95 z-30 border border-stone-200/60 pointer-events-auto"
      >
        <Heart
          className={`w-4 h-4 transition-colors ${
            isInWishlist ? "fill-rose-500 text-rose-500" : "text-stone-700 hover:text-rose-600"
          }`}
        />
      </button>

      {/* Product Information (Title + Price) */}
      <div className="pt-2 sm:pt-2.5 flex-1 flex flex-col justify-between pointer-events-none">
        <div>
          <h3
            className="text-xs sm:text-sm font-medium text-[#1A3122] group-hover:text-[#7A8060] transition-colors line-clamp-1 leading-snug"
            title={product.title}
          >
            {product.title}
          </h3>

          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-sm sm:text-base font-bold text-[#1A3122]">
              {formatPrice(effectivePrice, selectedCurrency)}
            </span>
            {salePrice && (
              <span className="text-xs text-[#B7A691] line-through">
                {formatPrice(regularPrice, selectedCurrency)}
              </span>
            )}
          </div>

          {product.colors && product.colors.length > 0 && (
            <div className="flex items-center gap-1.5 mt-1.5">
              {product.colors.slice(0, 5).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="w-3 h-3 rounded-full border border-[#1A3122]/20 shadow-2xs"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Full-Width Add To Cart Button - z-30 with pointer-events-auto sits above the Link */}
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={handleQuickAdd}
          className={`w-full py-2.5 sm:py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-300 mt-2.5 flex items-center justify-center gap-1.5 active:scale-[0.98] relative z-30 pointer-events-auto ${
            isOutOfStock
              ? "bg-stone-200 text-stone-400 cursor-not-allowed border border-stone-200"
              : isAdded
              ? "bg-[#7A8060] text-white shadow-sm"
              : "bg-[#1A3122] hover:bg-[#132419] text-[#EEDCC5] border border-[#C2A265]/30 shadow-sm hover:shadow"
          }`}
        >
          {isOutOfStock ? (
            <span>Out of Stock</span>
          ) : isAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added</span>
            </>
          ) : (
            <span>Add to Cart</span>
          )}
        </button>
      </div>
    </div>
  );
}
