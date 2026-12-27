import bcrypt from "bcryptjs";
import { createHash, randomInt } from "node:crypto";
import { Types } from "mongoose";
import { EmailOtp, type OtpPurpose } from "@/models/EmailOtp";

const subjects: Record<OtpPurpose, string> = {
  REGISTER: "Verify your Ghazipur Online email",
  LOGIN: "Your Ghazipur Online sign-in code",
  RESET: "Reset your Ghazipur Online password",
};

export const passwordBinding = (hash: string) => createHash("sha256").update(hash).digest("hex");

function challengeId(email: string, purpose: OtpPurpose) {
  return new Types.ObjectId(createHash("sha256").update(purpose + ":" + email).digest("hex").slice(0, 24));
}

export async function sendEmailOtp(email: string, purpose: OtpPurpose, binding?: string) {
  const key = process.env.RESEND_API_KEY?.trim() || process.env.SMTP_PASS?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!key?.startsWith("re_") || !from) return 503;

  const now = Date.now();
  const id = challengeId(email, purpose);
  const code = String(randomInt(100000, 1000000));
  const codeHash = await bcrypt.hash(code, 10);
  try {
    await EmailOtp.updateOne(
      { _id: id, createdAt: { $lte: new Date(now - 60_000) } },
      { $set: { email, purpose, codeHash, createdAt: new Date(now), expiresAt: new Date(now + 600_000), attempts: 0, binding: binding ?? "" } },
      { upsert: true },
    );
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return 429;
    throw error;
  }

  let failureStatus: number | "provider-limit" = 502;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from, to: [email], subject: subjects[purpose],
        text: "Your Ghazipur Online code is " + code + ". It expires in 10 minutes. If you did not request it, ignore this email.",
      }),
    });
    if (response.ok) return 200;
    const error = await response.json().catch(() => null) as { name?: string } | null;
    const reason = typeof error?.name === "string" && /^[a-z_]{1,60}$/.test(error.name) ? error.name : undefined;
    console.error("Resend OTP delivery failed", { status: response.status, reason });
    if (response.status === 401 || response.status === 403) failureStatus = 503;
    if (response.status === 429) failureStatus = "provider-limit";
  } catch {
    console.error("Resend OTP delivery could not be reached");
  }
  await EmailOtp.deleteOne({ _id: id, codeHash });
  return failureStatus;
}

export async function consumeEmailOtp(email: string, purpose: OtpPurpose, code: string, binding = "") {
  if (!/^\d{6}$/.test(code)) return false;
  const record = await EmailOtp.findOneAndUpdate(
    { _id: challengeId(email, purpose), binding, expiresAt: { $gt: new Date() }, attempts: { $lt: 5 } },
    { $inc: { attempts: 1 } },
  ).lean();
  if (!record || !await bcrypt.compare(code, record.codeHash)) return false;
  const result = await EmailOtp.deleteOne({ _id: record._id, codeHash: record.codeHash, expiresAt: { $gt: new Date() } });
  return result.deletedCount === 1;
}
