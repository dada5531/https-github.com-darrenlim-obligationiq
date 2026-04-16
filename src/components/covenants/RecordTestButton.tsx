"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Loader2, ClipboardCheck } from "lucide-react";
import { useRouter } from "next/navigation";

export function RecordTestButton({
  covenantId,
  isFinancial,
}: {
  covenantId: string;
  isFinancial: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [periodLabel, setPeriodLabel] = useState("");
  const [measuredValue, setMeasuredValue] = useState("");
  const [status, setStatus] = useState("COMPLIANT");
  const [notes, setNotes] = useState("");

  const submit = async () => {
    if (!periodLabel) return;
    setBusy(true);
    try {
      await fetch(`/api/covenants/${covenantId}/test`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          periodLabel,
          measuredValue: measuredValue ? parseFloat(measuredValue) : null,
          status,
          notes: notes || undefined,
        }),
      });
      setOpen(false);
      setPeriodLabel("");
      setMeasuredValue("");
      setStatus("COMPLIANT");
      setNotes("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} size="sm">
        <ClipboardCheck className="h-4 w-4 mr-1" />
        Record Test
      </Button>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3 text-sm">
      <div className="font-medium text-navy-500">Record Covenant Test</div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-slate-500">Period</label>
          <Input
            placeholder="e.g. Q1 2026"
            value={periodLabel}
            onChange={(e) => setPeriodLabel(e.target.value)}
          />
        </div>
        {isFinancial ? (
          <div>
            <label className="text-xs text-slate-500">Measured Value</label>
            <Input
              type="number"
              step="0.01"
              placeholder="e.g. 3.25"
              value={measuredValue}
              onChange={(e) => setMeasuredValue(e.target.value)}
            />
          </div>
        ) : null}
      </div>
      <div>
        <label className="text-xs text-slate-500">Status</label>
        <select
          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="COMPLIANT">Compliant</option>
          <option value="AT_RISK">At Risk</option>
          <option value="BREACHED">Breached</option>
          <option value="WAIVED">Waived</option>
        </select>
      </div>
      <div>
        <label className="text-xs text-slate-500">Notes (optional)</label>
        <Input
          placeholder="Add context..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
      <div className="flex gap-2">
        <Button onClick={submit} disabled={busy || !periodLabel} size="sm">
          {busy ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <CheckCircle2 className="h-4 w-4 mr-1" />}
          Submit
        </Button>
        <Button variant="outline" size="sm" onClick={() => setOpen(false)} disabled={busy}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
