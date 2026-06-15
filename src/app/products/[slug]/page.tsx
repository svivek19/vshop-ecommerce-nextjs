import { notFound } from "next/navigation";
import { getProductBySlug, getReviews, getProducts } from "@/db/queries";
import ProductDetailsClient from "./ProductDetailsClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: `${product.name} | AURA Store`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [{ url: product.images?.[0] || "" }]
    }
  };
}

export default async function ProductDetailsPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return notFound();

  // Load reviews and related products
  const reviews = await getReviews(product.id);
  const allProducts = await getProducts();
  const relatedProducts = allProducts.filter(
    (p: any) => p.categoryId === product.categoryId && p.id !== product.id
  );

  // Serialize dates to prevent JSON exceptions
  const serializedProduct = {
    ...product,
    createdAt: typeof product.createdAt === "string" ? product.createdAt : product.createdAt.toISOString()
  };

  const serializedReviews = (reviews as any[]).map((r: any) => ({
    ...r,
    createdAt: typeof r.createdAt === "string" ? r.createdAt : r.createdAt.toISOString()
  }));

  const serializedRelated = (relatedProducts as any[]).map((p: any) => ({
    ...p,
    createdAt: typeof p.createdAt === "string" ? p.createdAt : p.createdAt.toISOString()
  }));

  return (
    <ProductDetailsClient
      product={serializedProduct}
      reviews={serializedReviews}
      relatedProducts={serializedRelated}
    />
  );
}
