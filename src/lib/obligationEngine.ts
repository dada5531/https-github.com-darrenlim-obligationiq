// ObligationIQ — Unified Obligation Engine
//
// Central helpers that the rest of the app calls into to:
//   * create obligations from domain events (invoice submitted, IP filing, etc.)
//   * emit alerts when thresholds are crossed or deadlines loom
//   * escalate or complete obligations consistently
//
// Every module shares this spine. That's the platform thesis.

import { prisma } from "@/lib/prisma";

export type ObligationType =
  | "INVOICE_REVIEW"
  | "IP_RENEWAL"
  | "REGULATORY"
  | "CONTRACT"
  | "BUDGET_REVIEW"
  | "BILLING_DISPUTE"
  | "COVENANT";

export type ObligationPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type ObligationStatus =
  | "PENDING"
  | "IN_REVIEW"
  | "COMPLETED"
  | "OVERDUE"
  | "ESCALATED";

export type AlertSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

interface CreateObligationInput {
  companyId: string;
  type: ObligationType;
  title: string;
  description?: string;
  dueDate: Date;
  priority?: ObligationPriority;
  assignedToId?: string | null;
}

export async function createObligation(input: CreateObligationInput) {
  return prisma.obligation.create({
    data: {
      companyId: input.companyId,
      type: input.type,
      title: input.title,
      description: input.description,
      dueDate: input.dueDate,
      priority: input.priority || "MEDIUM",
      status: "PENDING",
      assignedToId: input.assignedToId ?? null,
    },
  });
}

interface EmitAlertInput {
  obligationId?: string | null;
  type: "DEADLINE" | "BUDGET_THRESHOLD" | "ANOMALY" | "RENEWAL" | "COVENANT";
  message: string;
  severity: AlertSeverity;
}

export async function emitAlert(input: EmitAlertInput) {
  return prisma.alert.create({
    data: {
      obligationId: input.obligationId ?? null,
      type: input.type,
      message: input.message,
      severity: input.severity,
    },
  });
}

export async function completeObligation(obligationId: string) {
  return prisma.obligation.update({
    where: { id: obligationId },
    data: { status: "COMPLETED", completedAt: new Date() },
  });
}

// ---------------------------------------------------------------------------
// Domain events
// ---------------------------------------------------------------------------

/**
 * Called when a new invoice lands. Creates a review obligation and links the
 * invoice to it, then emits an alert scoped to that obligation.
 */
export async function onInvoiceSubmitted(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { lawFirm: true, matter: true },
  });
  if (!invoice) return null;

  const dueDate = new Date(invoice.submittedDate);
  dueDate.setDate(dueDate.getDate() + 14);

  const obligation = await createObligation({
    companyId: invoice.companyId,
    type: "INVOICE_REVIEW",
    title: `Review invoice ${invoice.invoiceNumber} — ${invoice.lawFirm.name}`,
    description: `Matter: ${invoice.matter.title}. Total: $${invoice.totalAmount.toLocaleString()}`,
    dueDate,
    priority: invoice.totalAmount > 100_000 ? "HIGH" : "MEDIUM",
  });

  await prisma.invoice.update({
    where: { id: invoiceId },
    data: { obligationId: obligation.id },
  });

  await emitAlert({
    obligationId: obligation.id,
    type: "DEADLINE",
    severity: invoice.totalAmount > 100_000 ? "HIGH" : "MEDIUM",
    message: `New invoice pending review — ${invoice.lawFirm.name}, $${invoice.totalAmount.toLocaleString()}`,
  });

  return obligation;
}

/**
 * Called when a matter's spend crosses a budget threshold. Uses a simple
 * percentage trigger so the same helper powers the dashboard alerts and any
 * cron-based batch job.
 */
export async function checkBudgetThreshold(matterId: string) {
  const matter = await prisma.matter.findUnique({
    where: { id: matterId },
    include: { lawFirm: true },
  });
  if (!matter || matter.budget <= 0) return null;

  const utilization = matter.currentSpend / matter.budget;
  if (utilization < 0.8) return null;

  // Avoid flooding — if a BUDGET_REVIEW obligation already exists for this
  // matter and is still open, reuse it rather than creating a new one.
  const existing = await prisma.obligation.findFirst({
    where: {
      companyId: matter.companyId,
      type: "BUDGET_REVIEW",
      status: { in: ["PENDING", "IN_REVIEW", "ESCALATED"] },
      title: { contains: matter.matterNumber },
    },
  });

  const severity: AlertSeverity = utilization >= 1 ? "CRITICAL" : "HIGH";
  const priority: ObligationPriority = utilization >= 1 ? "CRITICAL" : "HIGH";
  const pct = Math.round(utilization * 100);
  const message =
    utilization >= 1
      ? `${matter.title} is ${pct}% of budget — over-spend`
      : `${matter.title} at ${pct}% of budget — approaching cap`;

  if (existing) {
    if (existing.priority !== priority) {
      await prisma.obligation.update({
        where: { id: existing.id },
        data: { priority, status: utilization >= 1 ? "ESCALATED" : existing.status },
      });
    }
    await emitAlert({
      obligationId: existing.id,
      type: "BUDGET_THRESHOLD",
      severity,
      message,
    });
    return existing;
  }

  const obligation = await createObligation({
    companyId: matter.companyId,
    type: "BUDGET_REVIEW",
    title: `Budget review — ${matter.title} (${matter.matterNumber})`,
    description: `Matter with ${matter.lawFirm.name} is at ${pct}% of its budget.`,
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    priority,
  });
  await emitAlert({
    obligationId: obligation.id,
    type: "BUDGET_THRESHOLD",
    severity,
    message,
  });
  return obligation;
}

/**
 * Sweep over all obligations for a company and escalate anything past its due
 * date. Intended to run from a scheduled job (or the Reset Demo Data route in
 * the MVP). Returns a summary of what changed.
 */
export async function escalateOverdueObligations(companyId: string) {
  const now = new Date();
  const stale = await prisma.obligation.findMany({
    where: {
      companyId,
      status: { in: ["PENDING", "IN_REVIEW"] },
      dueDate: { lt: now },
    },
  });

  let escalated = 0;
  for (const o of stale) {
    await prisma.obligation.update({
      where: { id: o.id },
      data: { status: "ESCALATED", priority: "CRITICAL" },
    });
    await emitAlert({
      obligationId: o.id,
      type: "DEADLINE",
      severity: "CRITICAL",
      message: `Escalated: ${o.title} is overdue`,
    });
    escalated++;
  }

  // Warn on anything due in the next 48 hours that hasn't been alerted on
  // today — a light-touch deadline reminder.
  const soon = new Date();
  soon.setDate(soon.getDate() + 2);
  const upcoming = await prisma.obligation.findMany({
    where: {
      companyId,
      status: { in: ["PENDING", "IN_REVIEW"] },
      dueDate: { gte: now, lte: soon },
    },
  });
  let warned = 0;
  for (const o of upcoming) {
    await emitAlert({
      obligationId: o.id,
      type: "DEADLINE",
      severity: "HIGH",
      message: `Due soon: ${o.title}`,
    });
    warned++;
  }

  return { escalated, warned };
}

// ---------------------------------------------------------------------------
// Covenant domain events
// ---------------------------------------------------------------------------

/**
 * Ensures a COVENANT obligation exists for an upcoming test date. Deduplicates
 * against any open obligation already linked to this covenant.
 */
export async function onCovenantTestDue(covenantId: string) {
  const covenant = await prisma.covenant.findUnique({
    where: { id: covenantId },
    include: { document: true },
  });
  if (!covenant || !covenant.nextTestDate) return null;

  // If an open obligation already exists, skip
  if (covenant.obligationId) {
    const existing = await prisma.obligation.findUnique({
      where: { id: covenant.obligationId },
    });
    if (existing && !["COMPLETED", "OVERDUE"].includes(existing.status)) {
      return existing;
    }
  }

  const days = Math.ceil(
    (covenant.nextTestDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );
  const priority: ObligationPriority =
    days <= 7 ? "CRITICAL" : days <= 14 ? "HIGH" : "MEDIUM";

  const obligation = await createObligation({
    companyId: covenant.document.companyId,
    type: "COVENANT",
    title: `Covenant test due — ${covenant.name}`,
    description: `${covenant.document.title} (${covenant.document.counterparty}). ${covenant.testingFrequency} testing.`,
    dueDate: covenant.nextTestDate,
    priority,
  });

  await prisma.covenant.update({
    where: { id: covenantId },
    data: { obligationId: obligation.id },
  });

  if (days <= 14) {
    await emitAlert({
      obligationId: obligation.id,
      type: "COVENANT",
      severity: priority === "CRITICAL" ? "CRITICAL" : "HIGH",
      message: `Covenant test due in ${days}d — ${covenant.name} (${covenant.document.counterparty})`,
    });
  }

  return obligation;
}

/**
 * Records a test result for a covenant, updates compliance status, advances
 * the next test date, and completes the linked obligation.
 */
export async function recordCovenantTestResult(input: {
  covenantId: string;
  periodLabel: string;
  measuredValue?: number | null;
  status: string;
  notes?: string;
}) {
  const covenant = await prisma.covenant.findUnique({
    where: { id: input.covenantId },
    include: { document: true },
  });
  if (!covenant) return null;

  const result = await prisma.covenantTestResult.create({
    data: {
      covenantId: input.covenantId,
      testDate: new Date(),
      periodLabel: input.periodLabel,
      measuredValue: input.measuredValue ?? null,
      thresholdValue: covenant.thresholdValue,
      status: input.status,
      notes: input.notes,
    },
  });

  // Advance next test date
  let nextTestDate: Date | null = null;
  if (covenant.nextTestDate) {
    const next = new Date(covenant.nextTestDate);
    switch (covenant.testingFrequency) {
      case "QUARTERLY":
        next.setMonth(next.getMonth() + 3);
        break;
      case "SEMI_ANNUAL":
        next.setMonth(next.getMonth() + 6);
        break;
      case "ANNUAL":
        next.setFullYear(next.getFullYear() + 1);
        break;
      default:
        break;
    }
    if (next.getTime() !== covenant.nextTestDate.getTime()) {
      nextTestDate = next;
    }
  }

  await prisma.covenant.update({
    where: { id: input.covenantId },
    data: {
      complianceStatus: input.status,
      nextTestDate,
    },
  });

  // Complete linked obligation
  if (covenant.obligationId) {
    await completeObligation(covenant.obligationId);
  }

  // Emit alert on breach
  if (input.status === "BREACHED") {
    await emitAlert({
      obligationId: covenant.obligationId,
      type: "COVENANT",
      severity: "CRITICAL",
      message: `COVENANT BREACH — ${covenant.name} (${covenant.document.counterparty})`,
    });
  }

  return result;
}
