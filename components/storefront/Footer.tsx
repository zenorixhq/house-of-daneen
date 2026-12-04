"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { storeConfig } from "@/config/store.config";
import {
  MessageCircle,
  Instagram,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { BrandLogo } from "@/components/storefront/BrandLogo";
import { PolicyModal, PolicyTab } from "@/components/storefront/PolicyModal";

export function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [policyModalTab, setPolicyModalTab] = useState<PolicyTab | null>(null);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-[#1A3122] text-[#EEDCC5] border-t border-[#7A8060]/30 mt-16 sm:mt-24 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Column 1: Brand & House Essence */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo variant="full" showTagline={true} theme="dark" />

            <p className="text-xs sm:text-sm text-[#EEDCC5]/80 font-light leading-relaxed max-w-sm">
              Contemporary clothing, fine breathable fabrics, and thoughtful accessories crafted for effortless everyday elegance.
            </p>

            {/* Social & WhatsApp Buttons */}
            <div className="flex items-center gap-3 pt-1">
              <a
                href={storeConfig.brand.socials.instagram || "https://www.instagram.com/houseofdaneen"}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-[#EEDCC5]/10 border border-[#EEDCC5]/20 flex items-center justify-center text-[#EEDCC5]/80 hover:text-[#C2A265] hover:border-[#C2A265]/60 transition-all"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>

              <a
                href={`https://wa.me/${storeConfig.brand.contact.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-[#EEDCC5]/10 border border-[#EEDCC5]/20 flex items-center justify-center text-[#EEDCC5]/80 hover:text-[#C2A265] hover:border-[#C2A265]/60 transition-all"
                aria-label="WhatsApp Concierge"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Collections */}
          <div className="lg:col-span-2 space-y-3">
            <h5 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2A265]">
              Collections
            </h5>
            <ul className="space-y-2 text-xs sm:text-[13px] text-[#EEDCC5]/75">
              <li>
                <Link href="/products?category=the-cotton-addict" className="hover:text-white transition-colors">
                  The Cotton Addict
                </Link>
              </li>
              <li>
                <Link href="/products?category=daneen-lumes" className="hover:text-white transition-colors">
                  Daneen Lumes
                </Link>
              </li>
              <li>
                <Link href="/products?category=haya-essentials" className="hover:text-white transition-colors">
                  Haya Essentials
                </Link>
              </li>
              <li>
                <Link href="/products?category=linen-and-loom" className="hover:text-white transition-colors">
                  Linen &amp; Loom
                </Link>
              </li>
              <li>
                <Link href="/products?category=everyday-edit" className="hover:text-white transition-colors">
                  Everyday Edit
                </Link>
              </li>
              <li>
                <Link href="/products?category=festive-atelier" className="hover:text-white transition-colors">
                  Festive Atelier
                </Link>
              </li>
              <li>
                <Link href="/products" className="text-[#C2A265] hover:underline transition-colors flex items-center gap-1 pt-1 font-medium">
                  <span>All Collections</span>
                  <span>→</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Client Care & Policies */}
          <div className="lg:col-span-3 space-y-3">
            <h5 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2A265]">
              Client Care
            </h5>
            <ul className="space-y-2 text-xs sm:text-[13px] text-[#EEDCC5]/75">
              <li>
                <button
                  onClick={() => setPolicyModalTab("size-guide")}
                  className="hover:text-white transition-colors text-left"
                >
                  Apparel Size Guide
                </button>
              </li>
              <li>
                <button
                  onClick={() => setPolicyModalTab("care-guide")}
                  className="hover:text-white transition-colors text-left"
                >
                  Fabric &amp; Garment Care
                </button>
              </li>
              <li>
                <button
                  onClick={() => setPolicyModalTab("shipping")}
                  className="hover:text-white transition-colors text-left"
                >
                  Shipping &amp; Delivery
                </button>
              </li>
              <li>
                <button
                  onClick={() => setPolicyModalTab("return-refund")}
                  className="hover:text-white transition-colors text-left"
                >
                  Returns &amp; Exchange Policy
                </button>
              </li>
              <li className="pt-0.5">
                <Link href="/account" className="hover:text-white transition-colors text-[#EEDCC5]">
                  Track Your Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div className="lg:col-span-3 space-y-3">
            <h5 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2A265]">
              Stay in Touch
            </h5>
            <p className="text-xs text-[#EEDCC5]/75 leading-relaxed font-light">
              Receive private previews, seasonal lookbooks, and early access to new arrivals.
            </p>

            {subscribed ? (
              <div className="p-3 rounded-xl bg-[#C2A265]/15 border border-[#C2A265]/40 text-xs text-[#EEDCC5] font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C2A265] flex-shrink-0" />
                <span>Thank you for joining House of Daneen previews.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="relative flex items-center pt-1">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-3.5 pr-20 py-2.5 text-xs rounded-xl bg-[#EEDCC5]/10 border border-[#EEDCC5]/20 text-[#EEDCC5] placeholder:text-[#EEDCC5]/45 focus:outline-none focus:border-[#C2A265] focus:ring-1 focus:ring-[#C2A265] transition-all font-light"
                />
                <button
                  type="submit"
                  className="absolute right-1 px-3.5 py-1.5 text-xs font-bold rounded-lg bg-[#EEDCC5] text-[#1A3122] hover:bg-[#F4EFE6] transition-all flex items-center gap-1 shadow-sm active:scale-95"
                >
                  <span>Join</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </form>
            )}

            <p className="text-[10px] text-[#EEDCC5]/60 pt-1">
              WhatsApp Support: +{storeConfig.brand.contact.whatsappNumber}
            </p>
          </div>
        </div>

        {/* Bottom Legal & Trust Cues */}
        <div className="mt-12 pt-8 border-t border-[#EEDCC5]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EEDCC5]/65">
          <p>© {new Date().getFullYear()} House of Daneen. All rights reserved.</p>
          <div className="flex items-center gap-3 text-[11px] text-[#EEDCC5]/70">
            <span>Breathable Fabrics</span>
            <span className="text-[#EEDCC5]/30">•</span>
            <span>Small-Batch Tailoring</span>
            <span className="text-[#EEDCC5]/30">•</span>
            <span>Free Delivery Above ₹999</span>
          </div>
        </div>
      </div>

      <PolicyModal
        isOpen={!!policyModalTab}
        onClose={() => setPolicyModalTab(null)}
        initialTab={policyModalTab || "size-guide"}
      />
    </footer>
  );
}
