import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { passwordBinding, sendEmailOtp } from "@/lib/email-otp";
import { bad, clientIp, rateLimit, readJson } from "@/lib/http";
import { canAccessAdminPanel } from "@/lib/rbac";
import { OTP_PURPOSES } from "@/models/EmailOtp";
import { User } from "@/models/User";

const input = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  purpose: z.enum(OTP_PURPOSES),
});

export async function POST(req: Request) {
  const parsed = input.safeParse(await readJson(req));
  if (!parsed.success) return bad("Enter a valid email address and verification request.");
  const { email, purpose } = parsed.data;
  const windowMs = 15 * 60_000;
  if (!rateLimit("otp-ip:" + clientIp(req), 20, windowMs) || !rateLimit("otp-email:" + email, 6, windowMs)) {
    return bad("Too many requests. Please try again later.", 429);
  }
  try {
    await connectDB();
    const user = await User.findOne({ email }).select("role isActive passwordHash").lean();
    const accepted = () => NextResponse.json({ message: "If this email is eligible, a verification code will arrive shortly." });
    if (purpose === "REGISTER" && user) return bad("An account with this email already exists. Sign in instead.", 409);
    const admin = user?.isActive && canAccessAdminPanel(user.role);
    if ((purpose === "LOGIN" || purpose === "RESET") && (!user?.isActive || admin)) return accepted();
    const binding = user && (purpose === "RESET" || purpose === "LOGIN") ? passwordBinding(user.passwordHash) : undefined;
    const result = await sendEmailOtp(email, purpose, binding);
    if (result === 429) return bad("Please wait 60 seconds before requesting another code.", 429);
    if (result === "provider-limit") return bad("The email service has reached a sending limit. Please try again later.", 429);
    if (result === 503) return bad("OTP email delivery is unavailable. Please contact support if this continues.", 503);
    if (result !== 200) return bad("Email could not be sent. Please try again shortly.", result);
    return accepted();
  } catch {
    return bad("Failed to send verification code.", 500);
  }
}
