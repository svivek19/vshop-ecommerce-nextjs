import { getProducts, getCategories } from "@/db/queries";
import ProductsCatalog from "./ProductsCatalog";

// Force dynamic query results to allow live database search updates
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await getProducts();
  const categories = await getCategories();
  
  // Serialize dates to prevent JSON transmission errors
  const serializedProducts = (products as any[]).map((p: any) => ({
    ...p,
    createdAt: typeof p.createdAt === "string" ? p.createdAt : p.createdAt.toISOString()
  }));

  const serializedCategories = (categories as any[]).map((c: any) => ({
    ...c,
    createdAt: typeof c.createdAt === "string" ? c.createdAt : c.createdAt.toISOString()
  }));

  return (
    <ProductsCatalog
      initialProducts={serializedProducts}
      categories={serializedCategories}
    />
  );
}
