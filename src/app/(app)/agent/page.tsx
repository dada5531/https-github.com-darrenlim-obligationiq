import { Bot } from "lucide-react";
import { AgentConsole } from "@/components/agent/AgentConsole";
import { agentTools } from "@/lib/agentTools";

export const metadata = {
  title: "Agent Console · ObligationIQ",
};

export default function AgentPage() {
  const tools = agentTools.map((t) => ({ name: t.name, description: t.description }));
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
            <Bot className="h-3.5 w-3.5" />
            Agent-ready
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            Agent Console
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Plug Claude — or Manus, or any agentic framework — into the live
            obligation graph. Paste an API key, pick a preset task, and watch
            the model call read-only tools and return a board-ready answer.
            Every tool exposed here is a thin Prisma query, so the contract is
            trivially portable to an MCP server or webhook.
          </p>
        </div>
      </div>
      <AgentConsole tools={tools} />
    </div>
  );
}
