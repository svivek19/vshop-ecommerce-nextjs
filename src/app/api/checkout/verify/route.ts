import { NextRequest, NextResponse } from "next/server";
import { updateOrderPayment } from "@/db/queries";

export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get("orderId");
  const status = searchParams.get("status");
  const txId = searchParams.get("txId");
  
  if (!orderId || !status || !txId) {
    return NextResponse.json({ error: "Missing required verification parameters" }, { status: 400 });
  }
  
  try {
    const order = await updateOrderPayment(orderId, status, txId);
    return NextResponse.json({ success: true, order });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to verify transaction" }, { status: 500 });
  }
}
