import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { storeConfig } from "@/config/store.config";
import { Header } from "@/components/storefront/Header";
import { Footer } from "@/components/storefront/Footer";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { QuickViewModal } from "@/components/storefront/QuickViewModal";
import { WhatsAppFloat } from "@/components/storefront/WhatsAppFloat";
import { SmoothScrollProvider } from "@/components/common/SmoothScrollProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://daneen.store"),
  title: {
    default: `${storeConfig.meta.name} | ${storeConfig.meta.tagline}`,
    template: `%s | ${storeConfig.meta.name}`,
  },
  description: storeConfig.meta.description,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", sizes: "32x32", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://daneen.store",
    siteName: "House of Daneen",
    title: `${storeConfig.meta.name} | ${storeConfig.meta.tagline}`,
    description: storeConfig.meta.description,
    images: [
      {
        url: "/images/hero-bg.jpg",
        width: 1200,
        height: 630,
        alt: "House of Daneen — Clothing, Fabrics & Accessories",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${storeConfig.meta.name} | ${storeConfig.meta.tagline}`,
    description: storeConfig.meta.description,
    images: ["/images/hero-bg.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme } = storeConfig.brand;

  const dynamicThemeStyles = {
    "--primary": theme.primary,
    "--primary-hover": theme.primaryHover,
    "--primary-foreground": theme.primaryForeground,
    "--accent": theme.accent,
    "--accent-foreground": theme.accentForeground,
    "--radius": theme.borderRadius,
  } as React.CSSProperties;

  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`} style={dynamicThemeStyles}>
      <body className="min-h-screen flex flex-col font-sans bg-background text-foreground">
        <SmoothScrollProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />

          {/* Global Slide-overs & Modals */}
          <CartDrawer />
          <QuickViewModal />
          <WhatsAppFloat />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
