import Link from "next/link";
import { Bot, ArrowRight, Terminal } from "lucide-react";

export function AgentTeaser() {
  return (
    <section className="bg-navy-500 py-20 text-white">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 md:grid-cols-2 md:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/40 bg-teal-500/10 px-3 py-1 text-xs text-teal-100">
            <Bot className="h-3.5 w-3.5" />
            Agent-ready
          </div>
          <h2 className="mt-4 text-3xl font-bold md:text-4xl">
            Plug Manus, Claude, or any autonomous worker into your legal ops.
          </h2>
          <p className="mt-4 text-navy-100">
            Every module exposes typed, read-only tools through a bundled console
            you can test in a browser. Paste a Claude API key, pick a task, and
            watch the agent pull real data from the obligation graph and write a
            board-ready answer. Swap the key for a Manus flow, a webhook, or an
            MCP server — the contract stays identical.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/agent"
              className="inline-flex items-center gap-2 rounded-md bg-teal-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-teal-400"
            >
              Open agent console
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-md border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              See the dashboard first
            </Link>
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/30 p-1 shadow-2xl">
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2">
            <Terminal className="h-4 w-4 text-teal-300" />
            <div className="text-xs font-mono text-navy-200">agent · claude-sonnet-4-6</div>
          </div>
          <pre className="overflow-x-auto p-4 text-xs leading-relaxed text-teal-100">
{`› user: Which covenants are at risk this quarter?

↳ tool_use: list_covenants_by_status
   { "status": "AT_RISK" }

← tool_result:
   [
     { "name": "Maximum Leverage Ratio",
       "measured": 3.35, "threshold": 3.50 },
     { "name": "Minimum EBITDA",
       "measured": 182.4, "threshold": 175.0 }
   ]

✓ answer:
   Two covenants are trending toward breach
   on the JPMorgan facility — leverage at
   3.35x (cap 3.50x) and EBITDA at $182M
   (floor $175M). Board talking point…`}
          </pre>
        </div>
      </div>
    </section>
  );
}
