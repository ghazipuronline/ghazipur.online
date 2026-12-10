import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { SupportMessage } from "@/models/SupportMessage";
import { bad, clientIp, rateLimit, readJson } from "@/lib/http";

const Input = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.string().trim().email("Enter a valid email.").optional().or(z.literal("")),
  phone: z.string().trim().max(20).optional().default(""),
  topic: z.string().trim().max(60).optional().default("General"),
  message: z.string().trim().min(10, "Please write a few words about your question.").max(2000),
});

const supportRecipient = "ghazipurbusinessonline@gmail.com";

async function forwardSupportMessage(messageId: string, message: z.infer<typeof Input>) {
  const key = process.env.SMTP_PASS?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!key?.startsWith("re_") || !from) {
    console.warn("Support email is not configured", { messageId });
    return false;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `support-message/${messageId}`,
      },
      signal: AbortSignal.timeout(8_000),
      body: JSON.stringify({
        from,
        to: [supportRecipient],
        reply_to: message.email || undefined,
        subject: "New Ghazipur Online contact form message",
        text: [
          `Name: ${message.name}`,
          `Email: ${message.email || "-"}`,
          `Phone: ${message.phone || "-"}`,
          `Topic: ${message.topic}`,
          "",
          message.message,
        ].join("\n"),
      }),
    });
    if (response.ok) return true;
    console.error("Support email request was rejected", { messageId, status: response.status });
  } catch {
    console.error("Support email request failed", { messageId });
  }
  return false;
}

export async function POST(req: Request) {
  if (!rateLimit(`support:${clientIp(req)}`, 5, 60 * 60_000)) return bad("Too many messages. Please try later.", 429);
  const parsed = Input.safeParse(await readJson(req));
  if (!parsed.success) return bad(parsed.error.issues[0].message);
  if (!parsed.data.email && !parsed.data.phone) return bad("Give an email or phone so we can reply.");
  try {
    await connectDB();
    const saved = await SupportMessage.create({ ...parsed.data, ip: clientIp(req) });
    if (process.env.WEB3FORMS_ACCESS_KEY?.trim()) return NextResponse.json({ success: true });
    const emailForwarded = await forwardSupportMessage(String(saved._id), parsed.data);
    return NextResponse.json({ success: true, emailForwarded });
  } catch {
    return bad("Could not send your message.", 500);
  }
}
