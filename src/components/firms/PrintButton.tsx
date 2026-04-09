"use client";
import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="hidden md:inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs hover:bg-slate-50 no-print"
    >
      <Printer className="h-3 w-3" />
      Generate Report
    </button>
  );
}
