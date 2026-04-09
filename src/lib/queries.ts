import { prisma } from "./prisma";

// Returns the company id for the demo (single tenant)
export async function getDemoCompanyId() {
  const c = await prisma.company.findFirst({ select: { id: true } });
  if (!c) throw new Error("No company seeded. Run `npm run db:seed`.");
  return c.id;
}

export async function getDashboardMetrics() {
  const companyId = await getDemoCompanyId();

  const [
    approvedSum,
    openMatters,
    pendingInvoices,
    flaggedLineItems,
    avgReviewDays,
    matters,
  ] = await Promise.all([
    prisma.invoice.aggregate({
      _sum: { approvedAmount: true, totalAmount: true },
      where: { companyId, status: "APPROVED" },
    }),
    prisma.matter.count({ where: { companyId, status: "OPEN" } }),
    prisma.invoice.count({ where: { companyId, status: "PENDING" } }),
    prisma.invoiceLineItem.count({
      where: {
        invoice: { companyId },
        flagStatus: { in: ["WARNING", "VIOLATION"] },
      },
    }),
    prisma.invoice.findMany({
      where: { companyId, reviewedDate: { not: null } },
      select: { submittedDate: true, reviewedDate: true },
    }),
    prisma.matter.findMany({
      where: { companyId, status: "OPEN" },
      select: { budget: true, currentSpend: true },
    }),
  ]);

  const reviewDays = avgReviewDays.length
    ? avgReviewDays.reduce((sum, i) => {
        const d = (i.reviewedDate!.getTime() - i.submittedDate.getTime()) / 86400000;
        return sum + d;
      }, 0) / avgReviewDays.length
    : 0;

  const totalBudget = matters.reduce((s, m) => s + m.budget, 0);
  const totalSpend = matters.reduce((s, m) => s + m.currentSpend, 0);
  const utilization = totalBudget ? (totalSpend / totalBudget) * 100 : 0;

  return {
    ytdSpend: approvedSum._sum.approvedAmount || 0,
    ytdSpendChange: -3.2,
    openMatters,
    pendingInvoices,
    flaggedLineItems,
    avgReviewDays: Math.round(reviewDays),
    utilization,
    totalBudget,
    totalSpend,
  };
}

export async function getMonthlySpendByFirm() {
  const companyId = await getDemoCompanyId();
  const invoices = await prisma.invoice.findMany({
    where: { companyId, status: { in: ["APPROVED", "PARTIALLY_APPROVED", "PENDING"] } },
    select: { submittedDate: true, totalAmount: true, lawFirm: { select: { name: true } } },
  });

  const months: string[] = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toLocaleDateString("en-US", { month: "short", year: "2-digit" }));
  }

  const firms = Array.from(new Set(invoices.map((i) => i.lawFirm.name)));
  const data = months.map((m) => {
    const row: Record<string, any> = { month: m };
    firms.forEach((f) => (row[f] = 0));
    return row;
  });

  for (const inv of invoices) {
    const submitted = inv.submittedDate;
    const monthIdx = months.findIndex(
      (m) => m === submitted.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
    );
    if (monthIdx >= 0) {
      data[monthIdx][inv.lawFirm.name] =
        (data[monthIdx][inv.lawFirm.name] || 0) + inv.totalAmount;
    }
  }

  return { data, firms };
}

export async function getSpendByMatterType() {
  const companyId = await getDemoCompanyId();
  const matters = await prisma.matter.findMany({
    where: { companyId },
    select: { type: true, currentSpend: true },
  });
  const grouped: Record<string, number> = {};
  for (const m of matters) {
    grouped[m.type] = (grouped[m.type] || 0) + m.currentSpend;
  }
  return Object.entries(grouped).map(([name, value]) => ({ name, value }));
}

export async function getBudgetAlerts() {
  const companyId = await getDemoCompanyId();
  const matters = await prisma.matter.findMany({
    where: { companyId, status: "OPEN" },
    include: { lawFirm: { select: { name: true } } },
  });
  return matters
    .map((m) => {
      const utilization = m.budget ? (m.currentSpend / m.budget) * 100 : 0;
      const monthsOpen = Math.max(
        1,
        Math.round((Date.now() - m.openDate.getTime()) / (30 * 86400000)),
      );
      const monthlyBurn = m.currentSpend / monthsOpen;
      const projected = m.currentSpend + monthlyBurn * 6;
      return {
        id: m.id,
        title: m.title,
        firm: m.lawFirm.name,
        budget: m.budget,
        spend: m.currentSpend,
        projected,
        utilization,
      };
    })
    .sort((a, b) => b.utilization - a.utilization)
    .slice(0, 5);
}

export async function getUpcomingObligations(limit = 10) {
  const companyId = await getDemoCompanyId();
  return prisma.obligation.findMany({
    where: { companyId, status: { in: ["PENDING", "IN_REVIEW", "OVERDUE"] } },
    orderBy: [{ priority: "desc" }, { dueDate: "asc" }],
    take: limit,
    include: { assignedTo: { select: { name: true } } },
  });
}
