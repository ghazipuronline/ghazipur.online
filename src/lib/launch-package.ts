import { Types } from "mongoose";
import { connectDB } from "./mongodb";
import { Payment } from "@/models/Payment";
import { Business } from "@/models/Business";
import { Plan } from "@/models/Plan";

export const packagePricing = { launch: 2999, regular: 6999, limit: 100 };

export function getLaunchPlanId() {
  const id = process.env.LAUNCH_PACKAGE_PLAN_ID?.trim();
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  return process.env.LAUNCH_PACKAGE_ENABLED === "true" && process.env.RAZORPAY_KEY_ID?.startsWith("rzp_live_")
    && secret && id && /^[a-f0-9]{24}$/i.test(id) ? id : null;
}

export async function getLaunchPackageOffer(): Promise<{ planId: string | null; remaining: number | null }> {
  const planId = getLaunchPlanId();
  try {
    await connectDB();
    const directCount = await Business.countDocuments({ "checkout.status": "VERIFIED", "checkout.basePaise": packagePricing.launch * 100 });
    if (!planId || !await Plan.exists({ _id: planId, isActive: true })) return { planId, remaining: Math.max(0, packagePricing.limit - directCount) };
    const registrations = await Payment.aggregate<{ count: number }>([
      { $match: { planId: new Types.ObjectId(planId), status: "SUCCESS", launchVerified: true, amount: packagePricing.launch } },
      { $group: { _id: "$businessId" } },
      { $limit: packagePricing.limit },
      { $count: "count" },
    ]);
    return { planId, remaining: Math.max(0, packagePricing.limit - directCount - (registrations[0]?.count ?? 0)) };
  } catch {
    return { planId, remaining: 0 };
  }
}
