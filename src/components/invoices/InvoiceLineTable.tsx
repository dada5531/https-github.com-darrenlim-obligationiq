"use client";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

interface LineItem {
  id: string;
  utbmsCode: string;
  description: string;
  hours: number;
  rate: number;
  amount: number;
  workDate: string;
  flagStatus: "CLEAN" | "WARNING" | "VIOLATION";
  flagReason: string | null;
  confidenceScore: number | null;
  aiAnalysis: string | null;
  timekeeper: { name: string; title: string };
}

const ROW_BG: Record<string, string> = {
  CLEAN: "bg-white",
  WARNING: "bg-amber-50/60",
  VIOLATION: "bg-rose-50/70",
};

const FLAG_VARIANT: Record<string, any> = {
  CLEAN: "success",
  WARNING: "warning",
  VIOLATION: "destructive",
};

export function InvoiceLineTable({ items }: { items: LineItem[] }) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
          <tr>
            <th className="px-3 py-2 text-left w-6"></th>
            <th className="px-3 py-2 text-left">Code</th>
            <th className="px-3 py-2 text-left">Date</th>
            <th className="px-3 py-2 text-left">Description / Timekeeper</th>
            <th className="px-3 py-2 text-right">Hrs</th>
            <th className="px-3 py-2 text-right">Rate</th>
            <th className="px-3 py-2 text-right">Amount</th>
            <th className="px-3 py-2 text-center">Flag</th>
            <th className="px-3 py-2 text-right">AI</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => {
            const isExpanded = expanded.has(item.id);
            const canExpand = item.flagStatus !== "CLEAN";
            return (
              <>
                <tr
                  key={item.id}
                  className={cn(ROW_BG[item.flagStatus], canExpand && "cursor-pointer hover:brightness-95")}
                  onClick={() => canExpand && toggle(item.id)}
                >
                  <td className="px-3 py-2">
                    {canExpand ? (
                      isExpanded ? (
                        <ChevronDown className="h-3 w-3 text-slate-400" />
                      ) : (
                        <ChevronRight className="h-3 w-3 text-slate-400" />
                      )
                    ) : null}
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-600">{item.utbmsCode}</td>
                  <td className="px-3 py-2 text-slate-500 whitespace-nowrap">
                    {formatDate(item.workDate)}
                  </td>
                  <td className="px-3 py-2">
                    <div className="text-slate-800 max-w-md">{item.description}</div>
                    <div className="text-slate-400 text-[10px] mt-0.5">
                      {item.timekeeper.name} · {item.timekeeper.title.replace("_", " ")}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right text-slate-700">{item.hours.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right text-slate-700">
                    {item.rate ? `$${item.rate}` : "—"}
                  </td>
                  <td className="px-3 py-2 text-right font-medium text-slate-900">
                    {formatCurrency(item.amount)}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <Badge variant={FLAG_VARIANT[item.flagStatus]}>
                      {item.flagReason ? item.flagReason.replace("_", " ") : item.flagStatus}
                    </Badge>
                  </td>
                  <td className="px-3 py-2 text-right text-slate-500">
                    {item.confidenceScore != null ? `${(item.confidenceScore * 100).toFixed(0)}%` : "—"}
                  </td>
                </tr>
                {isExpanded && canExpand ? (
                  <tr className={ROW_BG[item.flagStatus]}>
                    <td></td>
                    <td colSpan={8} className="px-3 pb-3">
                      <div className="rounded-md border border-slate-200 bg-white p-3 text-xs text-slate-700 leading-relaxed">
                        <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
                          AI Analysis
                        </div>
                        {item.aiAnalysis || "No analysis available."}
                      </div>
                    </td>
                  </tr>
                ) : null}
              </>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
