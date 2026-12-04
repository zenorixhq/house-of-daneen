"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Instagram, ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";

interface LookbookItem {
  id: string;
  title: string;
  collection: string;
  image: string;
  href: string;
}

const LOOKBOOK_ITEMS: LookbookItem[] = [
  {
    id: "look-1",
    title: "Sunlit Mulmul Edit",
    collection: "The Cotton Addict",
    image: "/images/collection-cotton-addict.jpg",
    href: "/products?category=the-cotton-addict",
  },
  {
    id: "look-2",
    title: "Evening Satin Drape",
    collection: "Daneen Lumes",
    image: "/images/collection-daneen-lumes.jpg",
    href: "/products?category=daneen-lumes",
  },
  {
    id: "look-3",
    title: "Graceful Modest Silhouettes",
    collection: "Haya Essentials",
    image: "/images/collection-haya-essentials.jpg",
    href: "/products?category=haya-essentials",
  },
  {
    id: "look-4",
    title: "Warm Linen Co-ords",
    collection: "Linen & Loom",
    image: "/images/in-the-house-linen.jpg",
    href: "/products?category=linen-and-loom",
  },
  {
    id: "look-5",
    title: "Festive Sage & Gold",
    collection: "Festive Atelier",
    image: "/images/in-the-house-festive.jpg",
    href: "/products?category=festive-atelier",
  },
];

export function InstagramReelSection() {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const handleScroll = () => {
    if (!carouselRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  const scroll = (direction: "left" | "right") => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({
      left: direction === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  return (
    <section className="w-full bg-[#F4EFE6] py-12 sm:py-16 md:py-20 border-t border-[#DDD5C7] text-[#1A3122]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* Section Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#7A8060]" />
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.25em] text-[#7A8060] font-semibold block">
              IN THE HOUSE
            </span>
          </div>

          <a
            href="https://www.instagram.com/houseofdaneen"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-editorial text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight text-[#1A3122] hover:text-[#7A8060] transition-colors"
          >
            <span>@houseofdaneen</span>
            <Instagram className="w-6 h-6 sm:w-8 sm:h-8 text-[#C2A265]" />
          </a>

          <p className="text-xs sm:text-sm text-[#1A3122]/70 font-light max-w-md mx-auto">
            Explore our latest clothing silhouettes, breathable fabrics, and styling inspiration.
          </p>
        </div>

        {/* Lookbook Stock Gallery Carousel */}
        <div className="relative">
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scroll("left")}
              className="absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#FAF7F2] text-[#1A3122] shadow-lg border border-[#DDD5C7] flex items-center justify-center hover:bg-[#1A3122] hover:text-[#EEDCC5] transition-all active:scale-95"
              aria-label="Previous lookbook cards"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {canScrollRight && (
            <button
              type="button"
              onClick={() => scroll("right")}
              className="absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#FAF7F2] text-[#1A3122] shadow-lg border border-[#DDD5C7] flex items-center justify-center hover:bg-[#1A3122] hover:text-[#EEDCC5] transition-all active:scale-95"
              aria-label="Next lookbook cards"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}

          <div
            ref={carouselRef}
            onScroll={handleScroll}
            className="flex gap-4 sm:gap-6 overflow-x-auto scrollbar-none snap-x snap-mandatory py-2 px-1 scroll-smooth"
          >
            {LOOKBOOK_ITEMS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="group relative w-[240px] sm:w-[270px] md:w-[290px] shrink-0 snap-start aspect-[4/5] rounded-2xl overflow-hidden bg-[#EEDCC5] shadow-md hover:shadow-xl hover:-translate-y-1.5 transition-all duration-500 ease-out border border-[#DDD5C7]"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A3122]/85 via-[#1A3122]/20 to-transparent flex flex-col justify-end p-4 text-[#EEDCC5]">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#C2A265] font-semibold">
                    {item.collection}
                  </span>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <h3 className="font-editorial text-lg font-semibold leading-snug text-white">
                      {item.title}
                    </h3>
                    <ArrowUpRight className="w-4 h-4 text-[#EEDCC5] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
