"use client";
import { useState } from "react";
import { Bot, Wrench, CheckCircle2, AlertTriangle, ChevronDown, ChevronRight } from "lucide-react";

export type AgentEvent =
  | { type: "status"; message: string }
  | { type: "tool_call"; name: string; input: unknown }
  | { type: "tool_result"; name: string; output: string; isError?: boolean }
  | { type: "text"; content: string }
  | { type: "done" }
  | { type: "error"; message: string };

function ToolResult({ name, output, isError }: { name: string; output: string; isError?: boolean }) {
  const [open, setOpen] = useState(false);
  const preview = output.length > 140 ? `${output.slice(0, 140)}…` : output;
  return (
    <div
      className={`rounded-md border ${
        isError ? "border-rose-200 bg-rose-50" : "border-slate-200 bg-slate-50"
      } text-xs`}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-start gap-2 px-3 py-2 text-left"
      >
        {open ? <ChevronDown className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" /> : <ChevronRight className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />}
        <div className="flex-1 min-w-0">
          <div className={`font-mono ${isError ? "text-rose-700" : "text-slate-600"}`}>
            ← {name} result
          </div>
          {!open ? (
            <div className="mt-1 truncate font-mono text-[11px] text-slate-500">{preview}</div>
          ) : null}
        </div>
      </button>
      {open ? (
        <pre className="overflow-x-auto border-t border-slate-200 px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-700">
          {output}
        </pre>
      ) : null}
    </div>
  );
}

export function EventStream({ events, running }: { events: AgentEvent[]; running: boolean }) {
  if (events.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        <Bot className="mb-2 h-6 w-6 text-teal-500" />
        <div className="font-medium text-slate-700">Agent transcript</div>
        <div className="mt-1 max-w-sm">
          Paste a Claude API key, pick a preset task (or write your own), and
          click <span className="font-semibold">Run</span>. Tool calls and the
          final answer will stream in here.
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-4">
      {events.map((e, i) => {
        if (e.type === "status") {
          return (
            <div key={i} className="text-xs text-slate-500">
              · {e.message}
            </div>
          );
        }
        if (e.type === "tool_call") {
          return (
            <div key={i} className="flex items-start gap-2 rounded-md border border-teal-200 bg-teal-50 px-3 py-2 text-xs">
              <Wrench className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-teal-700" />
              <div className="flex-1 min-w-0">
                <div className="font-mono font-medium text-teal-800">→ {e.name}</div>
                <pre className="mt-1 overflow-x-auto font-mono text-[11px] text-teal-700">
                  {JSON.stringify(e.input, null, 2)}
                </pre>
              </div>
            </div>
          );
        }
        if (e.type === "tool_result") {
          return <ToolResult key={i} name={e.name} output={e.output} isError={e.isError} />;
        }
        if (e.type === "text") {
          return (
            <div key={i} className="rounded-md bg-navy-500 px-4 py-3 text-sm leading-relaxed text-white shadow-sm">
              {e.content}
            </div>
          );
        }
        if (e.type === "done") {
          return (
            <div key={i} className="flex items-center gap-2 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Agent run complete.
            </div>
          );
        }
        if (e.type === "error") {
          return (
            <div key={i} className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
              <div>{e.message}</div>
            </div>
          );
        }
        return null;
      })}
      {running ? (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500" />
          Claude is thinking…
        </div>
      ) : null}
    </div>
  );
}
