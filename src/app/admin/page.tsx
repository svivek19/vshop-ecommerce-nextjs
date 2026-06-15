import { auth } from "@/auth";
import { redirect } from "next/navigation";
import {
  getProducts,
  getCategories,
  getOrders,
  getUsers,
  getCoupons,
  getActivityLogs,
  getMonthlySalesAnalytics
} from "@/db/queries";
import AdminDashboardClient from "./AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "admin") {
    redirect("/");
  }

  // Load backend records
  const products = await getProducts();
  const categories = await getCategories();
  const orders = await getOrders();
  const users = await getUsers();
  const coupons = await getCoupons();
  const logs = await getActivityLogs();
  const salesTrend = await getMonthlySalesAnalytics();

  // Compute analytics card stats
  const totalUsers = users.length;
  const totalOrders = orders.length;
  const totalProducts = products.length;

  // Revenue = net sum of all orders that are not Pending or Cancelled
  const totalRevenue = (orders as any[])
    .filter((o: any) => o.status !== "Cancelled" && o.status !== "Pending")
    .reduce((sum: number, o: any) => sum + o.totalAmount, 0);

  const analytics = {
    totalUsers,
    totalRevenue,
    totalOrders,
    totalProducts
  };

  // Serialize date records
  const serializedProducts = (products as any[]).map((p: any) => ({
    ...p,
    createdAt: typeof p.createdAt === "string" ? p.createdAt : p.createdAt.toISOString()
  }));

  const serializedCategories = (categories as any[]).map((c: any) => ({
    ...c,
    createdAt: typeof c.createdAt === "string" ? c.createdAt : c.createdAt.toISOString()
  }));

  const serializedOrders = (orders as any[]).map((o: any) => ({
    ...o,
    createdAt: typeof o.createdAt === "string" ? o.createdAt : o.createdAt.toISOString(),
    payment: o.payment ? {
      ...o.payment,
      verifiedAt: o.payment.verifiedAt
        ? (typeof o.payment.verifiedAt === "string" ? o.payment.verifiedAt : o.payment.verifiedAt.toISOString())
        : null
    } : undefined
  }));

  const serializedUsers = (users as any[]).map((u: any) => ({
    ...u,
    createdAt: typeof u.createdAt === "string" ? u.createdAt : u.createdAt.toISOString()
  }));

  const serializedCoupons = (coupons as any[]).map((c: any) => ({
    ...c,
    expiryDate: typeof c.expiryDate === "string" ? c.expiryDate : c.expiryDate.toISOString()
  }));

  const serializedLogs = (logs as any[]).map((l: any) => ({
    ...l,
    createdAt: typeof l.createdAt === "string" ? l.createdAt : l.createdAt.toISOString()
  }));

  return (
    <AdminDashboardClient
      analytics={analytics}
      salesTrend={salesTrend}
      products={serializedProducts}
      categories={serializedCategories}
      orders={serializedOrders}
      users={serializedUsers}
      coupons={serializedCoupons}
      logs={serializedLogs}
    />
  );
}
