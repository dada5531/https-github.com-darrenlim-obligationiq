"use client";
import { useState } from "react";
import { ChevronDown, ChevronRight, Wrench } from "lucide-react";

type ToolMeta = {
  name: string;
  description: string;
};

export function ToolCatalog({ tools }: { tools: ToolMeta[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-medium text-slate-900"
      >
        {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        <Wrench className="h-4 w-4 text-teal-600" />
        Tool catalog · {tools.length} read-only tools
      </button>
      {open ? (
        <ul className="divide-y divide-slate-100 border-t border-slate-100">
          {tools.map((t) => (
            <li key={t.name} className="px-4 py-3">
              <div className="font-mono text-xs text-teal-700">{t.name}</div>
              <div className="mt-1 text-xs text-slate-600">{t.description}</div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
