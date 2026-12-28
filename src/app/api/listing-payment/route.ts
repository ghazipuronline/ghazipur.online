import mongoose, { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { getLaunchPackageOffer, packagePricing } from "@/lib/launch-package";
import { bad, readJson } from "@/lib/http";
import { Business, type ListingCheckout } from "@/models/Business";
import { ListingCoupon } from "@/models/ListingCoupon";
import { AuditLog } from "@/models/AuditLog";

const request = z.discriminatedUnion("action", [
  z.object({ action: z.literal("quote"), id: z.string(), code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{0,32}$/) }),
  z.object({ action: z.literal("proof"), id: z.string(), utr: z.string().trim().regex(/^[0-9]{12}$/, "Enter the 12-digit UTR."), screenshot: z.string().max(1_400_000).default("") }),
  z.object({ action: z.enum(["verify", "reject", "request-proof"]), id: z.string() }),
  z.object({ action: z.literal("coupon"), code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{3,32}$/),
    discount: z.union([z.literal(10), z.literal(20), z.literal(50), z.literal(100)]),
    limit: z.number().int().min(1).max(10000), expiresAt: z.string().datetime().nullable(), active: z.boolean() }),
]);

class PaymentError extends Error {}

async function quote(id: string, ownerId: string, code: string) {
  const offer = await getLaunchPackageOffer();
  const basePaise = (offer.remaining === 0 ? packagePricing.regular : packagePricing.launch) * 100;
  return mongoose.connection.transaction(async (session) => {
    const filter = {
      _id: id, ownerId,
      $or: [{ paymentRequired: true }, { paymentRequired: { $exists: false }, status: "DRAFT" }],
    };
    const listing = await Business.findOne(filter).select("checkout").session(session).lean();
    if (!listing) throw new PaymentError("Listing not found.");
    const existing = listing.checkout;
    if (existing && (!code || existing.coupon === code)) return existing;
    if (existing && (existing.status !== "AWAITING_PAYMENT" || existing.coupon)) {
      throw new PaymentError("A coupon can only be added before submitting payment proof, and only one coupon can be used.");
    }
    const coupon = code ? await ListingCoupon.findOneAndUpdate({
      _id: code, active: true, $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
      $expr: { $lt: ["$used", "$limit"] },
    }, { $inc: { used: 1 } }, { session, new: true }).lean() : null;
    if (code && !coupon) throw new PaymentError("This coupon is unavailable, expired, or has reached its limit.");
    const orderBasePaise = existing?.basePaise ?? basePaise;
    const payablePaise = Math.round(orderBasePaise * (100 - (coupon?.discount ?? 0)) / 100);
    const checkout: ListingCheckout = { basePaise: orderBasePaise, payablePaise, coupon: coupon?._id, status: payablePaise ? "AWAITING_PAYMENT" : "WAIVED" };
    await Business.updateOne(filter, {
      $set: { checkout, paymentRequired: true, ...(payablePaise === 0 ? { status: "PENDING_APPROVAL" } : {}) },
    }, { session, runValidators: true });
    return checkout;
  });
}

export async function GET(req: Request) {
  const session = await auth();
  if ((session?.user as { role?: string } | undefined)?.role !== "SUPER_ADMIN") return bad("Forbidden.", 403);
  const id = new URL(req.url).searchParams.get("proof");
  if (!id || !isValidObjectId(id)) return bad("Invalid listing.");
  await connectDB();
  const listing = await Business.findById(id).select("checkout +checkout.screenshot").lean();
  const screenshot = listing?.checkout?.screenshot;
  const match = screenshot?.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) return bad("Screenshot not found.", 404);
  return new Response(new Uint8Array(Buffer.from(match[2], "base64")), {
    headers: { "Content-Type": match[1], "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}

export async function POST(req: Request) {
  const session = await auth();
  const user = session?.user as { id?: string; role?: string } | undefined;
  if (!user?.id) return bad("Please sign in.", 401);
  const parsed = request.safeParse(await readJson(req));
  if (!parsed.success) return bad(parsed.error.issues.find((issue) => issue.path.includes("utr"))?.message || "Check the payment details and try again.");
  const input = parsed.data;

  try {
    await connectDB();
    if (input.action === "coupon") {
      if (user.role !== "SUPER_ADMIN") return bad("Forbidden.", 403);
      const { code, discount, limit, expiresAt, active } = input;
      await ListingCoupon.updateOne({ _id: code }, {
        $set: { discount, limit, expiresAt: expiresAt ? new Date(expiresAt) : null, active },
        $setOnInsert: { used: 0 },
      }, { upsert: true, runValidators: true });
      return NextResponse.json({ success: true });
    }
    if (!isValidObjectId(input.id)) return bad("Invalid listing.");
    if (input.action === "quote") {
      const checkout = await quote(input.id, user.id, input.code);
      const uri = new URLSearchParams({
        pa: "8005056531@ptyes", pn: "Ghazipur Online", am: (checkout.payablePaise / 100).toFixed(2), cu: "INR", tn: "Listing " + input.id,
      });
      const upi = checkout.payablePaise && ["AWAITING_PAYMENT", "PROOF_REQUESTED"].includes(checkout.status) ? "upi://pay?" + uri : undefined;
      const { basePaise, payablePaise, coupon, status } = checkout;
      return NextResponse.json({ checkout: { basePaise, payablePaise, coupon, status }, upi, qr: upi ? await QRCode.toDataURL(upi, { width: 320 }) : undefined });
    }
    if (input.action === "proof") {
      const { utr, screenshot } = input;
      if (screenshot && !/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(screenshot)) {
        return bad("Use a JPG, PNG or WebP screenshot.");
      }
      await Business.init();
      const updated = await Business.updateOne({
        _id: input.id, ownerId: user.id, paymentRequired: true, "checkout.status": { $in: ["AWAITING_PAYMENT", "PROOF_REQUESTED"] },
      }, {
        $set: { "checkout.status": "PENDING_VERIFICATION", "checkout.hasScreenshot": Boolean(screenshot), "checkout.utr": utr, ...(screenshot ? { "checkout.screenshot": screenshot } : {}) },
        ...(!screenshot ? { $unset: { "checkout.screenshot": "" } } : {}),
      });
      if (!updated.matchedCount) return bad("This listing is not awaiting payment proof.", 409);
      return NextResponse.json({ success: true });
    }

    if (user.role !== "SUPER_ADMIN") return bad("Forbidden.", 403);
    const verified = input.action === "verify";
    const updated = await Business.updateOne({
      _id: input.id, paymentRequired: true, "checkout.status": "PENDING_VERIFICATION",
      ...(verified ? { "checkout.utr": /^[0-9]{12}$/ } : {}),
    }, {
      $set: { "checkout.status": verified ? "VERIFIED" : input.action === "reject" ? "REJECTED" : "PROOF_REQUESTED", "checkout.reviewedAt": new Date(),
        status: verified ? "PENDING_APPROVAL" : "DRAFT" },
    });
    if (!updated.matchedCount) return bad(verified ? "Only pending proof with a valid UTR can be verified. Request new proof if the UTR is missing." : "This payment is no longer awaiting verification.", 409);
    await AuditLog.create({ actorId: user.id, action: "LISTING_PAYMENT_" + input.action.toUpperCase(), target: input.id });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof PaymentError) return bad(error.message, 409);
    if ((error as { code?: number }).code === 11000) return bad("This payment reference is already attached to an order.", 409);
    console.error("Listing payment request failed", (error as Error).name);
    return bad("Could not complete the payment request. Please try again.", 500);
  }
}
