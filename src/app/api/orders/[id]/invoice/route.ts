import { NextRequest, NextResponse } from "next/server";
import { getOrderById, getAddresses } from "@/db/queries";
import { jsPDF } from "jspdf";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const order = await getOrderById(id);
    if (!order) {
      return new NextResponse("Order not found", { status: 404 });
    }

    const addressesList = await getAddresses(order.userId);
    const address = addressesList.find((a: any) => a.id === order.addressId) || addressesList[0];

    const doc = new jsPDF();
    
    // Set theme colors (slate grey accents)
    const primaryColor = [15, 23, 42]; // Slate-900
    const secondaryColor = [71, 85, 105]; // Slate-600
    const borderColor = [226, 232, 240]; // Slate-200
    
    // Branding Header
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("AURA STORE", 20, 25);
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text("Premium Minimalist Tech & Accessories", 20, 30);
    doc.text("contact@aurastore.com | https://aurastore.com", 20, 35);
    
    // Invoice Meta
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("INVOICE", 140, 25);
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text(`Invoice No: INV-${order.code.split('-')[1] || order.code}`, 140, 31);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 140, 37);
    doc.text(`Order Status: ${order.status}`, 140, 43);
    
    // Divider
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.line(20, 48, 190, 48);
    
    // Billing and Shipping Block
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("BILL TO:", 20, 58);
    
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    if (address) {
      doc.text(address.label || "Customer Address", 20, 64);
      doc.text(address.street, 20, 70);
      doc.text(`${address.city}, ${address.state} - ${address.postalCode}`, 20, 76);
      doc.text(address.country, 20, 82);
    } else {
      doc.text("Walk-in Customer", 20, 64);
      doc.text("Online Transaction", 20, 70);
    }
    
    // Payment Method details
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("PAYMENT INFO:", 115, 58);
    
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    if (order.payment) {
      doc.text(`Method: ${order.payment.method}`, 115, 64);
      doc.text(`Status: ${order.payment.status}`, 115, 70);
      if (order.payment.transactionId) {
        doc.text(`Txn ID: ${order.payment.transactionId}`, 115, 76);
      }
    } else {
      doc.text("Method: Cash on Delivery (COD)", 115, 64);
      doc.text("Status: Pending Verification", 115, 70);
    }
    
    // Divider
    doc.line(20, 92, 190, 92);
    
    // Table headers
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Item Description", 20, 99);
    doc.text("Qty", 120, 99);
    doc.text("Unit Price", 140, 99);
    doc.text("Total", 170, 99);
    
    // Table Divider
    doc.line(20, 103, 190, 103);
    
    // Table items
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    let y = 111;
    order.items.forEach((item: any) => {
      doc.text(item.productName, 20, y);
      doc.text(item.quantity.toString(), 121, y);
      doc.text(`INR ${item.priceAtPurchase.toLocaleString()}`, 140, y);
      doc.text(`INR ${(item.priceAtPurchase * item.quantity).toLocaleString()}`, 170, y);
      y += 9;
    });
    
    // Total Divider
    doc.line(20, y - 2, 190, y - 2);
    y += 5;
    
    // Price breakdown calculations
    const subtotal = order.items.reduce((sum: number, it: any) => sum + (it.priceAtPurchase * it.quantity), 0);
    doc.text("Subtotal:", 135, y);
    doc.text(`INR ${subtotal.toLocaleString()}`, 170, y);
    
    if (order.discountAmount > 0) {
      y += 7;
      doc.text("Discount Code:", 135, y);
      doc.setTextColor(190, 24, 74); // Red/Pink Accent for discount
      doc.text(`- INR ${order.discountAmount.toLocaleString()}`, 170, y);
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    }
    
    y += 8;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Net Total Paid:", 135, y);
    doc.text(`INR ${order.totalAmount.toLocaleString()}`, 170, y);
    
    // Footer message
    y += 24;
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text("Thank you for choosing Aura Store. We design our technology to empower your minimal lifestyle.", 20, y);
    doc.text("Need support? Contact us at support@aurastore.com", 20, y + 4);

    const pdfBuffer = doc.output("arraybuffer");
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="invoice_${order.code}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Failed to generate server invoice PDF:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
