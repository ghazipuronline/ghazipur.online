import { Types } from "mongoose";
import { connectDB } from "./mongodb";
import { Payment } from "@/models/Payment";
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
  if (!planId) {
    return { planId: null, remaining: process.env.LAUNCH_PACKAGE_ENABLED ? 0 : null };
  }
  try {
    await connectDB();
    if (!await Plan.exists({ _id: planId, isActive: true })) return { planId, remaining: 0 };
    const registrations = await Payment.aggregate<{ count: number }>([
      { $match: { planId: new Types.ObjectId(planId), status: "SUCCESS", launchVerified: true, amount: packagePricing.launch } },
      { $group: { _id: "$businessId" } },
      { $limit: packagePricing.limit },
      { $count: "count" },
    ]);
    return { planId, remaining: packagePricing.limit - (registrations[0]?.count ?? 0) };
  } catch {
    return { planId, remaining: 0 };
  }
}
