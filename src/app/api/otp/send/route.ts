import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { EmailOtp } from "@/models/EmailOtp";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { User } from "@/models/User";

export async function POST(req: Request) {
  try {
    const { email, purpose: requestedPurpose } = await req.json();
    if (requestedPurpose !== "LOGIN") {
      return NextResponse.json({ error: "Signup does not require a verification code." }, { status: 400 });
    }
    const purpose = "LOGIN";
    if (typeof email !== "string" || !email.trim()) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    if (!/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(cleanEmail)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    const apiKey = process.env.SMTP_PASS?.trim();
    const from = process.env.EMAIL_FROM?.trim();
    if (!apiKey?.startsWith("re_") || !from) {
      return NextResponse.json({ error: "Email verification is not configured. Please contact the directory team." }, { status: 503 });
    }

    await connectDB();
    const existingUser = await User.exists({ email: cleanEmail, isActive: true });
    if (!existingUser) {
      return NextResponse.json({ error: "No account found with this email. Create a seller profile first." }, { status: 404 });
    }

    const recent = await EmailOtp.findOne({
      email: cleanEmail,
      purpose,
      createdAt: { $gt: new Date(Date.now() - 60 * 1000) },
    }).lean();

    if (recent) {
      return NextResponse.json({ error: "Please wait 60 seconds before requesting another OTP." }, { status: 429 });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = await bcrypt.hash(code, 10);

    const otpRecord = await EmailOtp.create({
      email: cleanEmail,
      purpose,
      codeHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    try {
      const emailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({
          from,
          to: [cleanEmail],
          subject: "Your sign-in verification code",
          text: `Your verification code is ${code}. It expires in 10 minutes. If you did not request this, ignore this email.`,
        }),
      });
      if (!emailResponse.ok) throw new Error(`Resend returned HTTP ${emailResponse.status}`);
    } catch (error) {
      await EmailOtp.deleteOne({ _id: otpRecord._id });
      console.error("OTP email delivery failed", error);
      return NextResponse.json({ error: "Could not send verification email. Please try again shortly." }, { status: 502 });
    }

    return NextResponse.json({ message: "Verification code sent to your email." });
  } catch {
    return NextResponse.json({ error: "Failed to generate OTP" }, { status: 500 });
  }
}
