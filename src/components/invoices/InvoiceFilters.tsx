"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";

export function InvoiceFilters({ firms }: { firms: { id: string; name: string }[] }) {
  const router = useRouter();
  const params = useSearchParams();

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value === "ALL") next.delete(key);
    else next.set(key, value);
    router.push(`/invoices?${next.toString()}`);
  };

  return (
    <Card className="p-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">Status</label>
          <Select
            value={params.get("status") || "ALL"}
            onChange={(e) => update("status", e.target.value)}
          >
            <option value="ALL">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="FLAGGED">Flagged</option>
            <option value="REJECTED">Rejected</option>
            <option value="PARTIALLY_APPROVED">Partially Approved</option>
          </Select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">Firm</label>
          <Select value={params.get("firm") || "ALL"} onChange={(e) => update("firm", e.target.value)}>
            <option value="ALL">All firms</option>
            {firms.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">Matter Type</label>
          <Select value={params.get("type") || "ALL"} onChange={(e) => update("type", e.target.value)}>
            <option value="ALL">All types</option>
            <option value="LITIGATION">Litigation</option>
            <option value="TRANSACTIONAL">Transactional</option>
            <option value="IP">IP</option>
            <option value="REGULATORY">Regulatory</option>
            <option value="EMPLOYMENT">Employment</option>
            <option value="CORPORATE">Corporate</option>
          </Select>
        </div>
      </div>
    </Card>
  );
}
