export interface StoreConfig {
  meta: {
    name: string;
    tagline: string;
    description: string;
    url: string;
    favicon: string;
  };
  brand: {
    logo: {
      text: string;
      subtext?: string;
      imageUrl?: string;
    };
    theme: {
      primary: string;         // HSL
      primaryHover: string;
      primaryForeground: string;
      accent: string;
      accentForeground: string;
      borderRadius: string;
      fontHeading: string;
      fontSans: string;
    };
    contact: {
      email: string;
      phone: string;
      whatsappNumber: string; // WhatsApp ordering phone without + or spaces
      address: string;
      hours: string;
    };
    socials: {
      instagram?: string;
      whatsapp?: string;
      facebook?: string;
    };
  };
  commerce: {
    defaultCurrency: "INR";
    supportedCurrencies: { code: string; symbol: string; name?: string; flag?: string; rate: number }[];
    freeShippingThreshold: number;
    flatShippingFee: number;
    shippingFeeKerala?: number;
    shippingFeeOutsideKerala?: number;
    shippingRates: {
      kerala: number;
      outsideKerala: number;
    };
    taxRatePercent: number;
    taxInclusive: boolean;
    checkoutMode: "whatsapp" | "gateway"; // 'whatsapp' directed ordering
    activeCoupons: {
      code: string;
      discountType: "percentage" | "fixed";
      amount: number;
      minSpend?: number;
      description: string;
      firstPurchaseOnly?: boolean;
    }[];
  };
  features: {
    enableWishlist: boolean;
    enableReviews: boolean;
    enableQuickView: boolean;
    enableStockBadges: boolean;
    enableAnnouncementBar: boolean;
    announcementText: string;
    enableWhatsAppFloat: boolean;
    enableCurrencySwitcher: boolean;
  };
}

export const storeConfig: StoreConfig = {
  meta: {
    name: "Daneen",
    tagline: "Effortless Contemporary Clothing",
    description: "Contemporary clothing and everyday silhouettes by Daneen. Crafted with breathable fabrics, timeless cuts, and curated color palettes.",
    url: "https://daneen.store",
    favicon: "/favicon.ico",
  },
  brand: {
    logo: {
      text: "Daneen",
      subtext: "CLOTHING • FABRICS • ACCESSORIES",
    },
    theme: {
      // Daneen Forest Green & Warm Botanical Ivory Palette
      primary: "118 23% 15%",       // Deep Forest Green #1F301E
      primaryHover: "118 26% 11%",  // Deeper Forest Green #152214
      primaryForeground: "38 38% 93%", // Warm Cream #F4EFE6
      accent: "92 22% 58%",         // Botanical Sage #8FA37E
      accentForeground: "118 23% 15%",
      borderRadius: "0.75rem",
      fontHeading: "var(--font-cormorant)",
      fontSans: "var(--font-sans)",
    },
    contact: {
      email: "hello@houseofdaneen.com",
      phone: "+91 94475 83808",
      whatsappNumber: "919447583808",
      address: "Opposite to U.C College, Aluva, 683102",
      hours: "Mon – Sat: 9:30 AM – 8:00 PM IST",
    },
    socials: {
      instagram: "https://www.instagram.com/house_of_daneen?jplx=MWF2amswa2NjZnV2cw==",
      whatsapp: "https://wa.me/919447583808",
    },
  },
  commerce: {
    defaultCurrency: "INR",
    supportedCurrencies: [
      { code: "INR", symbol: "₹", name: "India (₹)", flag: "🇮🇳", rate: 1.0 },
    ],
    freeShippingThreshold: 999,
    flatShippingFee: 50,
    shippingRates: {
      kerala: 50,
      outsideKerala: 70,
    },
    taxRatePercent: 0,
    taxInclusive: true,
    checkoutMode: "gateway",
    activeCoupons: [
      {
        code: "DANEEN10",
        discountType: "percentage",
        amount: 10,
        firstPurchaseOnly: false,
        description: "10% off for orders above ₹1999",
      },
    ],
  },
  features: {
    enableWishlist: true,
    enableReviews: true,
    enableQuickView: true,
    enableStockBadges: true,
    enableAnnouncementBar: false,
    announcementText: "House of Daneen • Contemporary Clothing, Fabrics & Accessories",
    enableWhatsAppFloat: true,
    enableCurrencySwitcher: false,
  },
};
