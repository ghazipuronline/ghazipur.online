import type { Key } from "@/lib/i18n/dict";
const TONE: Record<string, string> = {
  APPROVED: "chip-ok", PENDING_APPROVAL: "chip-warn", CHANGES_REQUESTED: "chip-sun", REJECTED: "chip-bad", SUSPENDED: "chip-bad", DRAFT: "chip-brand",
};
export default function StatusChip({ status, t }: { status: string; t: (k: Key) => string }) {
  return <span className={TONE[status] || "chip-brand"}>{t(`status.${status}` as Key)}</span>;
}
