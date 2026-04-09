import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAnthropicClient, ANTHROPIC_MODEL, isDemoMode } from "@/lib/ai";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: params.id },
    include: {
      lineItems: { include: { timekeeper: true } },
      lawFirm: { include: { timekeepers: true } },
      company: { include: { billingGuidelines: { where: { isActive: true } } } },
    },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const client = getAnthropicClient();
  const guidelines = invoice.company.billingGuidelines.map((g) => ({
    name: g.ruleName,
    type: g.ruleType,
    config: g.ruleConfig,
    description: g.description,
  }));
  const rateCard = invoice.lawFirm.timekeepers.map((t) => ({
    name: t.name,
    title: t.title,
    negotiatedRate: t.negotiatedRate,
  }));

  // In demo mode (or when no key), preserve the seeded analysis but mark the
  // invoice as having been "analyzed" so the UI updates.
  if (!client || isDemoMode()) {
    await prisma.invoice.update({
      where: { id: invoice.id },
      data: { status: invoice.status === "PENDING" ? "FLAGGED" : invoice.status },
    });
    return NextResponse.json({
      ok: true,
      message: "Demo mode: analysis using pre-seeded results.",
      lineItemCount: invoice.lineItems.length,
      flagsAdded: invoice.lineItems.filter((l) => l.flagStatus !== "CLEAN").length,
    });
  }

  const systemPrompt = `You are a legal billing analyst. Review each invoice line item and flag potential issues.

For each line item, return a JSON object with:
- lineItemId: the ID of the line item
- flagStatus: "CLEAN", "WARNING", or "VIOLATION"
- flagReason: short category (e.g., "BLOCK_BILLING", "RATE_VIOLATION", "STAFFING", "VAGUE_DESCRIPTION", "DUPLICATE", "EXCESSIVE_CHARGE")
- confidenceScore: 0.0 to 1.0
- analysis: 2-3 sentence explanation of the issue and recommended action

Apply these billing guidelines:
${JSON.stringify(guidelines, null, 2)}

Rate card for this firm:
${JSON.stringify(rateCard, null, 2)}

Return ONLY a valid JSON array. No markdown, no preamble.`;

  const userPrompt = JSON.stringify(
    invoice.lineItems.map((l) => ({
      lineItemId: l.id,
      utbmsCode: l.utbmsCode,
      description: l.description,
      hours: l.hours,
      rate: l.rate,
      amount: l.amount,
      timekeeper: { name: l.timekeeper.name, title: l.timekeeper.title },
    })),
    null,
    2,
  );

  try {
    const response = await client.messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    const text = response.content
      .filter((c: any) => c.type === "text")
      .map((c: any) => c.text)
      .join("");

    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) throw new Error("Expected array");

    let updated = 0;
    for (const item of parsed) {
      if (!item.lineItemId) continue;
      await prisma.invoiceLineItem.update({
        where: { id: item.lineItemId },
        data: {
          flagStatus: item.flagStatus || "CLEAN",
          flagReason: item.flagReason || null,
          confidenceScore: item.confidenceScore ?? null,
          aiAnalysis: item.analysis || null,
        },
      });
      updated++;
    }

    return NextResponse.json({
      ok: true,
      message: `Claude analysis complete. ${updated} line items updated.`,
      lineItemCount: invoice.lineItems.length,
    });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, message: "Analysis unavailable — please try again.", error: String(e?.message || e) },
      { status: 500 },
    );
  }
}
