import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { getLaunchPlanId, packagePricing } from "@/lib/launch-package";
import { Business } from "@/models/Business";
import { Payment } from "@/models/Payment";
import { Plan } from "@/models/Plan";

const objectId = z.string().regex(/^[a-f0-9]{24}$/i);
const capturedPayment = z.object({
  id: z.string().regex(/^pay_[a-z0-9]+$/i),
  status: z.literal("captured"),
  currency: z.literal("INR"),
  amount: z.number().int().positive(),
  notes: z.object({ businessId: objectId, sellerId: objectId, planId: objectId }),
});

export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!secret) return NextResponse.json({ error: "Webhook is not configured" }, { status: 503 });
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  if (!/^[a-f0-9]{64}$/i.test(signature) || !timingSafeEqual(expected, Buffer.from(signature, "hex"))) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid webhook body" }, { status: 400 });
  }

  if (event?.event !== "payment.captured") return NextResponse.json({ received: true });
  const parsed = capturedPayment.safeParse(event.payload?.payment?.entity);
  if (!parsed.success) return NextResponse.json({ received: true });

  const { id, amount, notes: { businessId, sellerId, planId } } = parsed.data;
  const launchPlanId = getLaunchPlanId();
  const isLaunchPrice = launchPlanId?.toLowerCase() === planId.toLowerCase() && amount === packagePricing.launch * 100;

  await connectDB();
  const launchVerified = !!isLaunchPrice && !!await Business.exists({ _id: businessId, ownerId: sellerId })
    && !!await Plan.exists({ _id: planId, isActive: true });
  if (await Payment.exists({ gatewayRef: id })) return NextResponse.json({ received: true });

  // A unique invoice number derived from the gateway ID deduplicates concurrent retries.
  await Payment.init();
  const invoiceNumber = `RZP-${id}`;
  try {
    await Payment.updateOne({ invoiceNumber }, {
      $setOnInsert: { businessId, sellerId, planId, amount: amount / 100, gatewayRef: id, mode: "RAZORPAY", status: "SUCCESS", invoiceNumber, launchVerified },
    }, { upsert: true });
  } catch (error) {
    if ((error as { code?: number }).code !== 11000 || !await Payment.exists({ invoiceNumber })) throw error;
  }
  return NextResponse.json({ received: true });
}
