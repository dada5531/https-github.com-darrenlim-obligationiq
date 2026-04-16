// Declarative tool catalog for the Agent Console.
//
// Every entry is both:
//   - an `input_schema` definition passed to Claude's tool-use API
//   - a Prisma-backed `run()` implementation executed server-side
//
// All tools are READ-ONLY in this first cut. Write-capable tools (flag
// invoice, record covenant test, mark renewal paid) are documented in the
// README as next steps but not exposed here.
import { prisma } from "./prisma";
import { formatCurrency, formatDate } from "./utils";

type JSONSchema = {
  type: "object";
  properties: Record<string, any>;
  required?: string[];
};

export type AgentTool = {
  name: string;
  description: string;
  input_schema: JSONSchema;
  run: (input: any) => Promise<string>;
};

function stringify(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

export const agentTools: AgentTool[] = [
  {
    name: "list_flagged_invoices",
    description:
      "List invoices that have AI-flagged line items (warnings or violations). Useful for identifying savings opportunities and billing guideline violations. Returns invoice id, firm, matter, total amount, status, and flag counts.",
    input_schema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Max number of invoices to return (default 10, max 50).",
        },
      },
    },
    async run({ limit = 10 }: { limit?: number }) {
      const take = Math.min(Math.max(1, limit ?? 10), 50);
      const invoices = await prisma.invoice.findMany({
        where: { status: { in: ["FLAGGED", "PENDING", "PARTIALLY_APPROVED"] } },
        include: {
          lawFirm: { select: { name: true } },
          matter: { select: { title: true, matterNumber: true } },
          lineItems: { select: { flagStatus: true } },
        },
        orderBy: { submittedDate: "desc" },
        take: 200,
      });
      const shaped = invoices
        .map((inv) => {
          const warnings = inv.lineItems.filter((l) => l.flagStatus === "WARNING").length;
          const violations = inv.lineItems.filter((l) => l.flagStatus === "VIOLATION").length;
          return {
            id: inv.id,
            invoiceNumber: inv.invoiceNumber,
            firm: inv.lawFirm.name,
            matter: inv.matter.title,
            matterNumber: inv.matter.matterNumber,
            status: inv.status,
            totalAmount: formatCurrency(inv.totalAmount),
            submittedDate: formatDate(inv.submittedDate),
            warnings,
            violations,
            flagCount: warnings + violations,
          };
        })
        .filter((inv) => inv.flagCount > 0)
        .slice(0, take);
      return stringify({ count: shaped.length, invoices: shaped });
    },
  },
  {
    name: "get_invoice",
    description:
      "Get full detail for a single invoice, including every line item, flag reason, timekeeper, and AI analysis. Use after list_flagged_invoices to investigate a specific invoice.",
    input_schema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "The invoice id (cuid) returned by list_flagged_invoices.",
        },
      },
      required: ["id"],
    },
    async run({ id }: { id: string }) {
      const invoice = await prisma.invoice.findUnique({
        where: { id },
        include: {
          lawFirm: { select: { name: true, amLawRanking: true } },
          matter: { select: { title: true, matterNumber: true, budget: true, currentSpend: true } },
          lineItems: {
            include: {
              timekeeper: { select: { name: true, title: true, standardRate: true, negotiatedRate: true } },
            },
            orderBy: { workDate: "asc" },
          },
        },
      });
      if (!invoice) return stringify({ error: `Invoice ${id} not found.` });
      return stringify({
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        firm: invoice.lawFirm.name,
        firmRanking: invoice.lawFirm.amLawRanking,
        matter: invoice.matter.title,
        matterNumber: invoice.matter.matterNumber,
        matterBudget: formatCurrency(invoice.matter.budget),
        matterSpend: formatCurrency(invoice.matter.currentSpend),
        status: invoice.status,
        totalAmount: formatCurrency(invoice.totalAmount),
        approvedAmount: formatCurrency(invoice.approvedAmount),
        adjustmentAmount: formatCurrency(invoice.adjustmentAmount),
        submittedDate: formatDate(invoice.submittedDate),
        reviewedDate: formatDate(invoice.reviewedDate),
        lineItems: invoice.lineItems.map((li) => ({
          timekeeper: li.timekeeper.name,
          title: li.timekeeper.title,
          utbmsCode: li.utbmsCode,
          description: li.description,
          hours: li.hours,
          rate: li.rate,
          negotiatedRate: li.timekeeper.negotiatedRate,
          amount: formatCurrency(li.amount),
          workDate: formatDate(li.workDate),
          flagStatus: li.flagStatus,
          flagReason: li.flagReason,
          confidenceScore: li.confidenceScore,
          aiAnalysis: li.aiAnalysis,
        })),
      });
    },
  },
  {
    name: "list_matters_at_risk",
    description:
      "List matters whose budget utilization is above a threshold percentage. Useful for identifying matters that are burning budget fastest and may need intervention.",
    input_schema: {
      type: "object",
      properties: {
        threshold: {
          type: "number",
          description: "Utilization percentage threshold (0-100). Defaults to 80.",
        },
      },
    },
    async run({ threshold = 80 }: { threshold?: number }) {
      const t = Math.max(0, Math.min(100, threshold ?? 80));
      const matters = await prisma.matter.findMany({
        where: { status: "OPEN" },
        include: {
          lawFirm: { select: { name: true } },
          internalLead: { select: { name: true } },
        },
      });
      const shaped = matters
        .map((m) => ({
          id: m.id,
          title: m.title,
          matterNumber: m.matterNumber,
          type: m.type,
          firm: m.lawFirm.name,
          lead: m.internalLead?.name ?? "Unassigned",
          budget: m.budget,
          currentSpend: m.currentSpend,
          utilization: m.budget > 0 ? (m.currentSpend / m.budget) * 100 : 0,
          openDate: formatDate(m.openDate),
        }))
        .filter((m) => m.utilization >= t)
        .sort((a, b) => b.utilization - a.utilization);
      return stringify({
        threshold: t,
        count: shaped.length,
        matters: shaped.map((m) => ({
          ...m,
          budget: formatCurrency(m.budget),
          currentSpend: formatCurrency(m.currentSpend),
          utilization: `${m.utilization.toFixed(1)}%`,
        })),
      });
    },
  },
  {
    name: "list_covenants_by_status",
    description:
      "List covenants with a given compliance status, including the most recent test result. Use to surface covenant breaches or at-risk trends.",
    input_schema: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["COMPLIANT", "AT_RISK", "BREACHED", "WAIVED", "NOT_YET_TESTED"],
          description: "Covenant compliance status.",
        },
      },
      required: ["status"],
    },
    async run({ status }: { status: string }) {
      const covenants = await prisma.covenant.findMany({
        where: { complianceStatus: status },
        include: {
          document: { select: { title: true, counterparty: true, principalAmount: true } },
          testResults: { orderBy: { testDate: "desc" }, take: 1 },
        },
      });
      return stringify({
        status,
        count: covenants.length,
        covenants: covenants.map((c) => ({
          id: c.id,
          name: c.name,
          document: c.document.title,
          counterparty: c.document.counterparty,
          principal: formatCurrency(c.document.principalAmount),
          covenantType: c.covenantType,
          testingFrequency: c.testingFrequency,
          threshold: c.thresholdValue,
          thresholdOperator: c.thresholdOperator,
          unit: c.unit,
          nextTestDate: formatDate(c.nextTestDate),
          latestTest: c.testResults[0]
            ? {
                period: c.testResults[0].periodLabel,
                measuredValue: c.testResults[0].measuredValue,
                status: c.testResults[0].status,
                notes: c.testResults[0].notes,
              }
            : null,
        })),
      });
    },
  },
  {
    name: "list_upcoming_obligations",
    description:
      "List obligations across every module (invoices, IP renewals, regulatory, covenants, contracts) due in the next N days. This is the unified obligation feed.",
    input_schema: {
      type: "object",
      properties: {
        days: {
          type: "number",
          description: "Look-ahead window in days (default 30).",
        },
      },
    },
    async run({ days = 30 }: { days?: number }) {
      const horizon = new Date();
      horizon.setDate(horizon.getDate() + (days ?? 30));
      const obligations = await prisma.obligation.findMany({
        where: {
          status: { in: ["PENDING", "IN_REVIEW", "OVERDUE", "ESCALATED"] },
          dueDate: { lte: horizon },
        },
        include: { assignedTo: { select: { name: true } } },
        orderBy: { dueDate: "asc" },
        take: 100,
      });
      return stringify({
        windowDays: days,
        count: obligations.length,
        obligations: obligations.map((o) => ({
          id: o.id,
          type: o.type,
          title: o.title,
          status: o.status,
          priority: o.priority,
          dueDate: formatDate(o.dueDate),
          assignedTo: o.assignedTo?.name ?? "Unassigned",
        })),
      });
    },
  },
  {
    name: "list_ip_renewals_due",
    description:
      "List IP renewal windows (patents, trademarks, designs) with a deadline in the next N days. Returns asset title, jurisdiction, deadline, fee, and status.",
    input_schema: {
      type: "object",
      properties: {
        days: {
          type: "number",
          description: "Look-ahead window in days (default 60).",
        },
      },
    },
    async run({ days = 60 }: { days?: number }) {
      const horizon = new Date();
      horizon.setDate(horizon.getDate() + (days ?? 60));
      const renewals = await prisma.iPRenewalWindow.findMany({
        where: {
          status: { in: ["UPCOMING", "ACTION_REQUIRED"] },
          deadlineDate: { lte: horizon },
        },
        include: { ipAsset: true },
        orderBy: { deadlineDate: "asc" },
      });
      const totalCost = renewals.reduce((sum, r) => sum + r.feeAmount, 0);
      return stringify({
        windowDays: days,
        count: renewals.length,
        totalRenewalCost: formatCurrency(totalCost),
        renewals: renewals.map((r) => ({
          id: r.id,
          title: r.ipAsset.title,
          type: r.ipAsset.type,
          jurisdiction: r.ipAsset.jurisdiction,
          registrationNumber: r.ipAsset.registrationNumber,
          estimatedValue: formatCurrency(r.ipAsset.estimatedValue),
          windowOpenDate: formatDate(r.windowOpenDate),
          deadlineDate: formatDate(r.deadlineDate),
          feeAmount: formatCurrency(r.feeAmount),
          status: r.status,
        })),
      });
    },
  },
  {
    name: "get_firm_performance",
    description:
      "Get performance metrics for a specific law firm: matter count, total billed, blended rate, write-down rate, and compliance score against billing guidelines.",
    input_schema: {
      type: "object",
      properties: {
        firmId: {
          type: "string",
          description: "Law firm id (cuid).",
        },
      },
      required: ["firmId"],
    },
    async run({ firmId }: { firmId: string }) {
      const firm = await prisma.lawFirm.findUnique({
        where: { id: firmId },
        include: {
          matters: { select: { id: true, status: true, currentSpend: true, budget: true } },
          invoices: {
            select: {
              totalAmount: true,
              approvedAmount: true,
              adjustmentAmount: true,
              lineItems: { select: { hours: true, amount: true, flagStatus: true } },
            },
          },
        },
      });
      if (!firm) return stringify({ error: `Firm ${firmId} not found.` });
      const totalBilled = firm.invoices.reduce((s, i) => s + i.totalAmount, 0);
      const totalApproved = firm.invoices.reduce((s, i) => s + i.approvedAmount, 0);
      const totalAdjustments = firm.invoices.reduce((s, i) => s + i.adjustmentAmount, 0);
      const allLineItems = firm.invoices.flatMap((i) => i.lineItems);
      const totalHours = allLineItems.reduce((s, li) => s + li.hours, 0);
      const totalAmount = allLineItems.reduce((s, li) => s + li.amount, 0);
      const violations = allLineItems.filter((li) => li.flagStatus === "VIOLATION").length;
      const warnings = allLineItems.filter((li) => li.flagStatus === "WARNING").length;
      const blendedRate = totalHours > 0 ? totalAmount / totalHours : 0;
      const writedownPct = totalBilled > 0 ? (totalAdjustments / totalBilled) * 100 : 0;
      const flagRate = allLineItems.length > 0 ? ((violations + warnings) / allLineItems.length) * 100 : 0;
      const complianceScore = Math.max(0, 100 - flagRate * 2);
      return stringify({
        id: firm.id,
        name: firm.name,
        city: firm.city,
        amLawRanking: firm.amLawRanking,
        matterCount: firm.matters.length,
        openMatters: firm.matters.filter((m) => m.status === "OPEN").length,
        totalBilled: formatCurrency(totalBilled),
        totalApproved: formatCurrency(totalApproved),
        totalAdjustments: formatCurrency(totalAdjustments),
        writedownPct: `${writedownPct.toFixed(1)}%`,
        blendedRate: formatCurrency(Math.round(blendedRate)),
        totalHours: Math.round(totalHours),
        flagCount: violations + warnings,
        violations,
        warnings,
        complianceScore: `${complianceScore.toFixed(1)}%`,
      });
    },
  },
  {
    name: "search_companies",
    description:
      "Search companies by name fragment and return their ids. Useful when a user references a company by name and the agent needs an id to scope other queries.",
    input_schema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Case-insensitive substring to match against company names.",
        },
      },
      required: ["query"],
    },
    async run({ query }: { query: string }) {
      const companies = await prisma.company.findMany({
        where: { name: { contains: query, mode: "insensitive" } },
        select: { id: true, name: true, industry: true, revenue: true },
      });
      return stringify({
        count: companies.length,
        companies: companies.map((c) => ({
          id: c.id,
          name: c.name,
          industry: c.industry,
          revenue: formatCurrency(c.revenue),
        })),
      });
    },
  },
];

// Shape passed to the Anthropic Messages API.
export const agentToolDefinitions = agentTools.map((t) => ({
  name: t.name,
  description: t.description,
  input_schema: t.input_schema,
}));

export function findTool(name: string): AgentTool | undefined {
  return agentTools.find((t) => t.name === name);
}
