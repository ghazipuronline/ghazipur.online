import { NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/mongodb";
import { Payment } from "@/models/Payment";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || "";

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  if (expectedSignature !== signature) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  await connectDB();
  const event = JSON.parse(rawBody);

  if (event.event === "payment.captured") {
    const paymentEntity = event.payload.payment.entity;
    const notes = paymentEntity.notes || {};

    if (notes.businessId && notes.sellerId && notes.planId) {
      await Payment.create({
        businessId: notes.businessId,
        sellerId: notes.sellerId,
        planId: notes.planId,
        amount: Number(paymentEntity.amount) / 100,
        gatewayRef: paymentEntity.id,
        mode: "RAZORPAY",
        status: "SUCCESS",
        invoiceNumber: `INV-${Date.now()}`,
      });
    }
  }

  return NextResponse.json({ received: true });
}
