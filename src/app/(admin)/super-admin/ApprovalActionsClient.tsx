"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, MessageSquareWarning, X } from "lucide-react";
import { useToast } from "@/components/Toast";

type Action = "APPROVED" | "REJECTED" | "CHANGES_REQUESTED";
const DONE: Record<Action, string> = { APPROVED: "Listing approved and published", REJECTED: "Listing rejected", CHANGES_REQUESTED: "Changes requested from the seller" };

export default function ApprovalActionsClient({ businessId, isSuperAdmin }: { businessId: string; isSuperAdmin: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [reason, setReason] = useState("");
  const [staffNote, setStaffNote] = useState("");
  const [busy, setBusy] = useState<Action | "note" | null>(null);

  const decide = async (action: Action) => {
    if (action !== "APPROVED" && !reason.trim()) { toast("Add a reason so the seller knows what to fix.", "error"); return; }
    setBusy(action);
    try {
      const res = await fetch("/api/admin/approve", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId, action, reason }) });
      const data = await res.json();
      if (!res.ok) toast(data.error || "Action failed", "error");
      else { toast(DONE[action]); router.refresh(); }
    } catch { toast("Network error. Try again.", "error"); }
    finally { setBusy(null); }
  };

  const saveNote = async () => {
    if (!staffNote.trim()) return;
    setBusy("note");
    try {
      const res = await fetch("/api/admin/staff-note", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId, note: staffNote }) });
      const data = await res.json();
      if (!res.ok) toast(data.error || "Could not save the note", "error");
      else { toast("Verification note saved"); setStaffNote(""); router.refresh(); }
    } finally { setBusy(null); }
  };

  if (!isSuperAdmin) {
    return (
      <div className="w-full rounded-xl border border-line bg-surface2/60 p-3 lg:w-80">
        <p className="mb-2 text-xs text-soft">Staff mode: add a verification note. Super Admin approves.</p>
        <div className="flex gap-2">
          <input value={staffNote} onChange={(e) => setStaffNote(e.target.value)} placeholder="Verification note…" className="input !py-2 text-sm" />
          <button disabled={busy !== null} onClick={saveNote} className="btn-primary !px-4">{busy === "note" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-2 lg:w-80">
      <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (required to reject)" className="input !py-2 text-sm" />
      <div className="grid grid-cols-[1fr_auto_auto] gap-2">
        <button disabled={busy !== null} onClick={() => decide("APPROVED")} className="btn-call !rounded-xl !py-2.5">{busy === "APPROVED" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}Approve</button>
        <button disabled={busy !== null} onClick={() => decide("CHANGES_REQUESTED")} title="Request changes" aria-label="Request changes" className="btn bg-sun/90 !rounded-xl text-[#08122a] hover:brightness-105">{busy === "CHANGES_REQUESTED" ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquareWarning className="h-4 w-4" />}</button>
        <button disabled={busy !== null} onClick={() => decide("REJECTED")} title="Reject" aria-label="Reject" className="btn bg-bad !rounded-xl text-white hover:brightness-110">{busy === "REJECTED" ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}</button>
      </div>
    </div>
  );
}
