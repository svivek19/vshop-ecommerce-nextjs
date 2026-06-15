import { NextRequest, NextResponse } from "next/server";
import { markNotificationRead } from "@/db/queries";

export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing Notification ID" }, { status: 400 });
  }
  
  try {
    await markNotificationRead(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to mark notification as read" }, { status: 500 });
  }
}
