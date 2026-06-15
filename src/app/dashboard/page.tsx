import { auth } from "@/auth";
import { getAddresses, getOrders } from "@/db/queries";
import DashboardClient from "./DashboardClient";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const userId = (session.user as any).id;
  const addresses = await getAddresses(userId);
  const orders = await getOrders(userId);

  // Serialize records
  const serializedAddresses = (addresses as any[]).map((a: any) => ({
    ...a
  }));

  const serializedOrders = (orders as any[]).map((o: any) => ({
    ...o,
    createdAt: typeof o.createdAt === "string" ? o.createdAt : o.createdAt.toISOString()
  }));

  const serializedUser = {
    id: userId,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: (session.user as any).role
  };

  return (
    <DashboardClient
      user={serializedUser}
      orders={serializedOrders}
      addresses={serializedAddresses}
    />
  );
}
