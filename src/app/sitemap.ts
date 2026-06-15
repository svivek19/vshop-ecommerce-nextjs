import { MetadataRoute } from 'next';
import { getProducts } from '@/db/queries';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let productUrls: any[] = [];
  try {
    const products = await getProducts();
    productUrls = (products as any[]).map((p: any) => ({
      url: `https://aurastore.com/products/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));
  } catch (e) {
    console.error("Failed to compile sitemap product list", e);
  }

  return [
    {
      url: 'https://aurastore.com',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: 'https://aurastore.com/products',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: 'https://aurastore.com/wishlist',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: 'https://aurastore.com/cart',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    ...productUrls,
  ];
}
