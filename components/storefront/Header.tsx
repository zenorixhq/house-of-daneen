"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { storeConfig } from "@/config/store.config";
import { useCartStore } from "@/store/useCartStore";
import {
  ShoppingBag,
  Heart,
  Search,
  Menu,
  X,
  User,
} from "lucide-react";
import { useProductStore } from "@/store/useProductStore";
import { formatPrice } from "@/lib/utils";
import { AnnouncementBar } from "@/components/storefront/AnnouncementBar";

export function Header() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (!headerRef.current) return;
    const updateHeight = () => {
      if (headerRef.current) {
        setHeaderHeight(headerRef.current.offsetHeight);
      }
    };
    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(headerRef.current);
    window.addEventListener("resize", updateHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, [pathname]);

  const products = useProductStore((s) => s.products);
  const items = useCartStore((s) => s.items);
  const wishlist = useCartStore((s) => s.wishlist);
  const selectedCurrency = useCartStore((s) => s.selectedCurrency);
  const openCart = useCartStore((s) => s.openCart);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;

  const isHomepage = pathname === "/";
  const isTransparent = isHomepage && !isScrolled;

  useEffect(() => {
    setMounted(true);
    useProductStore.getState().fetchProducts();
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 20);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const searchResults = searchQuery.trim()
    ? products
        .filter(
          (p) =>
            p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        .slice(0, 4)
    : [];

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/products" },
    { label: "New Arrivals", href: "/products?sort=newest" },
    { label: "About", href: "/about" },
    {
      label: "Contact",
      href: `https://wa.me/${storeConfig.brand.contact.whatsappNumber}?text=Hi%20House%20of%20Daneen%2C%20I%20have%20an%20inquiry`,
      external: true,
    },
  ];

  const collectionLinks = [
    { label: "Shop all clothing", href: "/products" },
    { label: "The Cotton Addict", href: "/products?category=the-cotton-addict" },
    { label: "Daneen Lumes", href: "/products?category=daneen-lumes" },
    { label: "Haya Essentials", href: "/products?category=haya-essentials" },
    { label: "Linen & Loom", href: "/products?category=linen-and-loom" },
    { label: "Everyday Edit", href: "/products?category=everyday-edit" },
    { label: "Festive Atelier", href: "/products?category=festive-atelier" },
  ];

  const iconButtonClass =
    "w-9 h-9 rounded-lg flex items-center justify-center relative transition-colors text-[#1A3122]/80 hover:text-[#1A3122] hover:bg-[#1A3122]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A3122]/30";

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-0 left-0 w-full z-50 transition-colors duration-200 touch-pan-y ${
          isTransparent
            ? "bg-transparent text-[#1A3122]"
            : "bg-[#F4EFE6]/92 backdrop-blur-md border-b border-[#1A3122]/10 text-[#1A3122]"
        }`}
      >
        <AnnouncementBar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
            {/* Left: Mobile Menu Trigger + House of Daneen Logo */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden w-9 h-9 -ml-2 rounded-lg flex items-center justify-center transition-colors text-[#1A3122] hover:bg-[#1A3122]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A3122]/30"
                aria-label="Open menu"
              >
                <Menu className="w-4 h-4" strokeWidth={1.5} />
              </button>

              <Link
                href="/"
                className="inline-flex items-center py-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A3122]/30"
                aria-label="House of Daneen Home"
              >
                <img
                  src="/images/daneen-logo-dark.png"
                  alt="House of Daneen"
                  className="h-8 sm:h-10 w-auto object-contain select-none"
                />
              </Link>
            </div>

            {/* Right: Navigation Links + Quiet Utility Icons */}
            <div className="flex items-center gap-6 lg:gap-8">
              <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noopener noreferrer" : undefined}
                      className={`text-sm font-normal tracking-normal transition-colors whitespace-nowrap py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A3122]/30 rounded-sm ${
                        isActive
                          ? "text-[#1A3122] font-medium border-b border-[#1A3122]"
                          : "text-[#1A3122]/75 hover:text-[#1A3122]"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setSearchOpen(true)}
                  className={iconButtonClass}
                  aria-label="Search"
                >
                  <Search className="w-4 h-4" strokeWidth={1.5} />
                </button>

                <Link
                  href="/account"
                  className={iconButtonClass}
                  aria-label="Account"
                >
                  <User className="w-4 h-4" strokeWidth={1.5} />
                </Link>

                {storeConfig.features.enableWishlist && (
                  <Link
                    href="/account?tab=wishlist"
                    className={iconButtonClass}
                    aria-label="Wishlist"
                  >
                    <Heart className="w-4 h-4" strokeWidth={1.5} />
                    {mounted && wishlistCount > 0 && (
                      <span className="absolute top-1 right-1 bg-[#1A3122] text-[#EEDCC5] text-[9px] font-medium tabular-nums min-w-[14px] h-[14px] px-1 rounded-full flex items-center justify-center">
                        {wishlistCount}
                      </span>
                    )}
                  </Link>
                )}

                <button
                  onClick={openCart}
                  className="h-9 px-2.5 rounded-lg flex items-center gap-1.5 relative transition-colors text-[#1A3122]/85 hover:text-[#1A3122] hover:bg-[#1A3122]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A3122]/30"
                  aria-label="Shopping bag"
                >
                  <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                  <span className="text-xs font-medium tabular-nums text-[#1A3122]">
                    {mounted ? itemCount : 0}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {!isHomepage && (
        <div
          style={headerHeight ? { height: `${headerHeight}px` } : undefined}
          className="w-full shrink-0 h-16 sm:h-20"
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#1A3122]/35 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-full max-w-xs bg-[#F4EFE6] text-[#1A3122] shadow-lg flex flex-col p-6 z-10 border-r border-[#1A3122]/10">
            <div className="flex items-center justify-between pb-4 border-b border-[#1A3122]/10">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center"
              >
                <img
                  src="/images/daneen-logo-dark.png"
                  alt="House of Daneen"
                  className="h-9 w-auto object-contain"
                />
              </Link>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-[#1A3122]/8 text-[#1A3122]"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <nav data-lenis-prevent className="flex-1 py-4 space-y-6 overflow-y-auto no-scrollbar">
              <div className="space-y-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                    className="block text-sm font-medium text-[#1A3122] py-2 px-2 rounded-lg hover:bg-[#1A3122]/6"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div className="pt-4 border-t border-[#1A3122]/10 space-y-1">
                <p className="text-xs font-medium text-[#7A8060] px-2 pb-1">
                  Collections
                </p>
                {collectionLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-sm text-[#1A3122]/80 hover:text-[#1A3122] py-1.5 px-2 rounded-lg hover:bg-[#1A3122]/6"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div className="pt-4 border-t border-[#1A3122]/10 space-y-1">
                <p className="text-xs font-medium text-[#7A8060] px-2 pb-1">
                  Client care
                </p>
                <Link
                  href="/policies?tab=size-guide"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-xs text-[#1A3122]/75 hover:text-[#1A3122] py-1.5 px-2 rounded-lg hover:bg-[#1A3122]/6"
                >
                  Apparel size guide
                </Link>
                <Link
                  href="/policies?tab=care-guide"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-xs text-[#1A3122]/75 hover:text-[#1A3122] py-1.5 px-2 rounded-lg hover:bg-[#1A3122]/6"
                >
                  Fabric &amp; garment care
                </Link>
                <Link
                  href="/policies?tab=shipping"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-xs text-[#1A3122]/75 hover:text-[#1A3122] py-1.5 px-2 rounded-lg hover:bg-[#1A3122]/6"
                >
                  Shipping &amp; delivery
                </Link>
                <Link
                  href="/policies?tab=return-refund"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-xs text-[#1A3122]/75 hover:text-[#1A3122] py-1.5 px-2 rounded-lg hover:bg-[#1A3122]/6"
                >
                  Returns &amp; exchange policy
                </Link>
              </div>
            </nav>

            <div className="pt-4 border-t border-[#1A3122]/10">
              <Link
                href="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-medium text-[#1A3122] hover:underline py-1 px-2"
              >
                Account &amp; orders
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Global Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <div
            className="fixed inset-0 bg-[#1A3122]/35 backdrop-blur-xs"
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery("");
            }}
          />
          <div className="relative w-full max-w-2xl bg-[#FAF7F2] border border-[#1A3122]/12 shadow-xl rounded-xl overflow-hidden z-10">
            <div className="flex items-center px-4 py-3 border-b border-[#1A3122]/10">
              <Search className="w-4 h-4 text-[#7A8060] mr-3" strokeWidth={1.5} />
              <input
                type="text"
                autoFocus
                placeholder="Search kurtas, dresses, linen co-ords, abayas"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-[#1A3122] placeholder:text-[#1A3122]/45 outline-none text-sm"
              />
              <button
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                }}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#1A3122]/8 text-[#1A3122]/70 hover:text-[#1A3122]"
                aria-label="Close search"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            {searchQuery.trim() && (
              <div data-lenis-prevent className="p-4 max-h-96 overflow-y-auto">
                {searchResults.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#7A8060] pb-1">
                      Matching pieces ({searchResults.length})
                    </p>
                    {searchResults.map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/${product.slug}`}
                        prefetch={true}
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery("");
                        }}
                        className="flex items-center gap-4 p-2 rounded-lg hover:bg-[#F4EFE6] transition-colors"
                      >
                        <img
                          src={product.images[0]}
                          alt={product.title}
                          className="w-12 h-12 object-cover rounded-lg flex-shrink-0 border border-[#1A3122]/10"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-[#1A3122] truncate">
                            {product.title}
                          </h4>
                          <p className="text-xs text-[#7A8060] capitalize">
                            {product.category.replace(/-/g, " ")}
                          </p>
                          <p className="text-xs font-medium tabular-nums text-[#1A3122] mt-0.5">
                            {formatPrice(
                              product.salePrice || product.price,
                              selectedCurrency
                            )}
                          </p>
                        </div>
                      </Link>
                    ))}
                    <div className="pt-2 text-center">
                      <Link
                        href={`/products?search=${encodeURIComponent(searchQuery)}`}
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery("");
                        }}
                        className="text-xs font-medium text-[#1A3122] hover:underline"
                      >
                        View all results for &ldquo;{searchQuery}&rdquo;
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center text-[#1A3122]/60 text-sm">
                    No clothing found matching &ldquo;{searchQuery}&rdquo;
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
