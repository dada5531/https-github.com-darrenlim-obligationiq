import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { agentToolDefinitions, findTool } from "@/lib/agentTools";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_ITERATIONS = 10;
const MAX_TOKENS = 4096;
const SYSTEM_PROMPT = `You are a legal operations analyst embedded in ObligationIQ, a unified legal obligation & spend intelligence platform. You have access to read-only tools that query the live obligation graph (invoices, matters, law firms, IP renewals, regulatory filings, and debt covenants).

When the user asks a question, reason about which tools will answer it, call them in sequence, and produce a concise, board-ready answer. Cite specific numbers (amounts, percentages, deadlines, covenant thresholds) from tool results. Prefer multiple focused tool calls over one broad query. Do not invent data — if a tool returns nothing, say so.

Keep the final answer short: 1-3 paragraphs, or a short bulleted list of actions.`;

type SSEEvent =
  | { type: "status"; message: string }
  | { type: "tool_call"; name: string; input: unknown }
  | { type: "tool_result"; name: string; output: string; isError?: boolean }
  | { type: "text"; content: string }
  | { type: "done" }
  | { type: "error"; message: string };

function sseLine(event: SSEEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

export async function POST(req: NextRequest) {
  const { apiKey, model, prompt } = (await req.json()) as {
    apiKey?: string;
    model?: string;
    prompt?: string;
  };

  if (!apiKey || !prompt) {
    return new Response(
      JSON.stringify({ error: "apiKey and prompt are required." }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: SSEEvent) => controller.enqueue(encoder.encode(sseLine(event)));

      try {
        // Per-request client. API key lives only on the stack frame —
        // never cached, never written to the DB, never logged.
        const client = new Anthropic({ apiKey });
        const modelId = model || "claude-sonnet-4-5";

        const messages: Anthropic.MessageParam[] = [
          { role: "user", content: prompt },
        ];

        send({ type: "status", message: "Starting agent loop…" });

        for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
          const response = await client.messages.create({
            model: modelId,
            max_tokens: MAX_TOKENS,
            system: SYSTEM_PROMPT,
            tools: agentToolDefinitions as Anthropic.Messages.Tool[],
            messages,
          });

          // Emit any text the model produced this turn.
          for (const block of response.content) {
            if (block.type === "text" && block.text.trim().length > 0) {
              send({ type: "text", content: block.text });
            }
          }

          if (response.stop_reason !== "tool_use") {
            send({ type: "done" });
            controller.close();
            return;
          }

          // Extend the conversation with the assistant's tool_use blocks
          // and then provide tool_result blocks for each one.
          messages.push({ role: "assistant", content: response.content });

          const toolResultBlocks: Anthropic.Messages.ToolResultBlockParam[] = [];
          for (const block of response.content) {
            if (block.type !== "tool_use") continue;

            send({ type: "tool_call", name: block.name, input: block.input });
            const tool = findTool(block.name);

            if (!tool) {
              const err = `Unknown tool: ${block.name}`;
              send({ type: "tool_result", name: block.name, output: err, isError: true });
              toolResultBlocks.push({
                type: "tool_result",
                tool_use_id: block.id,
                content: err,
                is_error: true,
              });
              continue;
            }

            try {
              const output = await tool.run(block.input);
              send({ type: "tool_result", name: block.name, output });
              toolResultBlocks.push({
                type: "tool_result",
                tool_use_id: block.id,
                content: output,
              });
            } catch (err: any) {
              const msg = err?.message ?? String(err);
              send({ type: "tool_result", name: block.name, output: msg, isError: true });
              toolResultBlocks.push({
                type: "tool_result",
                tool_use_id: block.id,
                content: msg,
                is_error: true,
              });
            }
          }

          messages.push({ role: "user", content: toolResultBlocks });
        }

        send({
          type: "error",
          message: `Agent hit max iterations (${MAX_ITERATIONS}) without a final answer.`,
        });
        controller.close();
      } catch (err: any) {
        const message = err?.message ?? String(err);
        controller.enqueue(encoder.encode(sseLine({ type: "error", message })));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
