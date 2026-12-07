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

export async function POST(req: Request) {
  if (!rateLimit(`support:${clientIp(req)}`, 5, 60 * 60_000)) return bad("Too many messages. Please try later.", 429);
  const parsed = Input.safeParse(await readJson(req));
  if (!parsed.success) return bad(parsed.error.issues[0].message);
  if (!parsed.data.email && !parsed.data.phone) return bad("Give an email or phone so we can reply.");
  try {
    await connectDB();
    await SupportMessage.create({ ...parsed.data, ip: clientIp(req) });
    return NextResponse.json({ success: true });
  } catch {
    return bad("Could not send your message.", 500);
  }
}
