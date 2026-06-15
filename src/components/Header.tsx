import { auth } from "@/auth";
import NavbarClient from "./NavbarClient";
import { getNotifications } from "@/db/queries";

export default async function Header() {
  const session = await auth();
  
  let notifications: any[] = [];
  if (session?.user && (session.user as any).id) {
    try {
      notifications = await getNotifications((session.user as any).id);
    } catch (e) {
      console.error("Failed to load header notifications", e);
    }
  }

  // Serialize dates to prevent JSON exceptions
  const serializedNotifications = notifications.map(n => ({
    ...n,
    createdAt: typeof n.createdAt === "string" ? n.createdAt : n.createdAt.toISOString()
  }));

  return <NavbarClient session={session} initialNotifications={serializedNotifications} />;
}
