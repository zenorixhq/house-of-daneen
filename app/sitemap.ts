import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { products as fallbackProducts } from "@/data/mockData";

export const revalidate = 86400; // Cache sitemap on Edge for 24 hours to eliminate bot origin transfer

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://daneen.store";

  let productUrls: MetadataRoute.Sitemap = [];
  if (process.env.DATABASE_URL) {
    try {
      const products = await prisma.product.findMany({
        select: { slug: true, updatedAt: true },
      });
      productUrls = products.map((p: any) => ({
        url: `${baseUrl}/products/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "daily" as const,
        priority: 0.8,
      }));
    } catch {
      productUrls = [];
    }
  } else {
    productUrls = fallbackProducts.map((p) => ({
      url: `${baseUrl}/products/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));
  }

  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/policies`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    },
  ];

  return [...staticUrls, ...productUrls];
}
