import { auth } from "@/auth";
import { getAddresses } from "@/db/queries";
import CheckoutClient from "./CheckoutClient";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/checkout");
  }
  
  const addresses = await getAddresses((session.user as any).id);
  
  return <CheckoutClient initialAddresses={addresses} />;
}
