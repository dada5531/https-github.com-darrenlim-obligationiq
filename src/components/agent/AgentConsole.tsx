"use client";
import { useState } from "react";
import { Play, KeyRound, Loader2, Eraser } from "lucide-react";
import { PresetChips } from "./PresetChips";
import { ToolCatalog } from "./ToolCatalog";
import { EventStream, type AgentEvent } from "./EventStream";

type Props = {
  tools: { name: string; description: string }[];
};

const MODELS = [
  { id: "claude-sonnet-4-5", label: "Sonnet 4.5 (recommended)" },
  { id: "claude-opus-4-5", label: "Opus 4.5" },
  { id: "claude-haiku-4-5", label: "Haiku 4.5 (fastest)" },
];

export function AgentConsole({ tools }: Props) {
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(MODELS[0].id);
  const [prompt, setPrompt] = useState("");
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [running, setRunning] = useState(false);

  async function run() {
    if (!apiKey.trim() || !prompt.trim() || running) return;
    setRunning(true);
    setEvents([]);
    try {
      const res = await fetch("/api/agent/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: apiKey.trim(), model, prompt: prompt.trim() }),
      });
      if (!res.ok || !res.body) {
        const err = await res.text().catch(() => "");
        setEvents((e) => [...e, { type: "error", message: err || `HTTP ${res.status}` }]);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let idx;
        while ((idx = buffer.indexOf("\n\n")) !== -1) {
          const frame = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 2);
          const line = frame.split("\n").find((l) => l.startsWith("data: "));
          if (!line) continue;
          try {
            const event = JSON.parse(line.slice(6)) as AgentEvent;
            setEvents((e) => [...e, event]);
          } catch {
            /* ignore malformed frame */
          }
        }
      }
    } catch (err: any) {
      setEvents((e) => [...e, { type: "error", message: err?.message ?? String(err) }]);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <div className="lg:col-span-2 space-y-5">
        <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
          <div>
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <KeyRound className="h-3.5 w-3.5" />
              Claude API key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-ant-api03-…"
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-mono focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              autoComplete="off"
              spellCheck={false}
            />
            <p className="mt-1.5 text-[11px] text-slate-500">
              Sent over HTTPS, used per-request, never stored or logged. Get one at{" "}
              <a
                href="https://console.anthropic.com/settings/keys"
                target="_blank"
                rel="noreferrer"
                className="text-teal-600 underline-offset-2 hover:underline"
              >
                console.anthropic.com
              </a>
              .
            </p>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Model
            </label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            >
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Presets
              </label>
              {prompt ? (
                <button
                  type="button"
                  onClick={() => setPrompt("")}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-700"
                >
                  <Eraser className="h-3 w-3" /> clear
                </button>
              ) : null}
            </div>
            <div className="mt-2">
              <PresetChips onPick={setPrompt} />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Prompt
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              placeholder="e.g. Which matters are burning budget fastest and who owns them?"
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>
          <button
            type="button"
            onClick={run}
            disabled={running || !apiKey.trim() || !prompt.trim()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Running…
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Run agent
              </>
            )}
          </button>
        </div>
        <ToolCatalog tools={tools} />
      </div>
      <div className="lg:col-span-3">
        <EventStream events={events} running={running} />
      </div>
    </div>
  );
}
