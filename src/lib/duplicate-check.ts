import { Business } from "@/models/Business";
import { Types } from "mongoose";

function normalizeText(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, "").trim();
}

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "").slice(-10);
}

export async function checkDuplicateBusiness(params: {
  districtId: Types.ObjectId | string;
  name: string;
  publicPhone: string;
}): Promise<boolean> {
  const normName = normalizeText(params.name);
  const normPhone = normalizePhone(params.publicPhone);

  const candidates = await Business.find(
    { districtId: params.districtId },
    { name: 1, publicPhone: 1 }
  ).lean();

  return candidates.some((b) => {
    const samePhone = normalizePhone(b.publicPhone) === normPhone;
    const sameName = normalizeText(b.name) === normName;
    return samePhone || sameName;
  });
}
