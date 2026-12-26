import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { consumeEmailOtp, passwordBinding } from "@/lib/email-otp";
import { bad, clientIp, rateLimit, readJson } from "@/lib/http";
import { canAccessAdminPanel } from "@/lib/rbac";
import { User } from "@/models/User";

const input = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  code: z.string().regex(/^\d{6}$/),
  password: z.string().min(8).max(100).refine((value) => Buffer.byteLength(value, "utf8") <= 72),
});

export async function POST(req: Request) {
  if (!rateLimit("otp-reset:" + clientIp(req), 20, 15 * 60_000)) return bad("Too many requests. Please try again later.", 429);
  const parsed = input.safeParse(await readJson(req));
  if (!parsed.success) return bad("Enter your email, six-digit code and a password of at least 8 characters (up to 72 bytes).");
  const { email, code, password } = parsed.data;
  try {
    await connectDB();
    const user = await User.findOne({ email, isActive: true }).select("passwordHash role").lean();
    if (!user || canAccessAdminPanel(user.role) || !await consumeEmailOtp(email, "RESET", code, passwordBinding(user.passwordHash))) {
      return bad("The code is invalid or expired.");
    }
    const changed = await User.updateOne(
      { _id: user._id, passwordHash: user.passwordHash, role: user.role, isActive: true },
      { $set: { passwordHash: await bcrypt.hash(password, 12), passwordChangedAt: new Date(), emailVerified: new Date() } },
    );
    if (changed.modifiedCount !== 1) return bad("Request a new code to reset your password.");
    return NextResponse.json({ success: true });
  } catch {
    return bad("Could not reset your password. Please try again.", 500);
  }
}
