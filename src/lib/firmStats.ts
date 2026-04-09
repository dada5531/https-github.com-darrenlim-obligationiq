import { prisma } from "./prisma";
import { getDemoCompanyId } from "./queries";

export async function getFirmsOverview() {
  const companyId = await getDemoCompanyId();
  const firms = await prisma.lawFirm.findMany({
    where: { companyId },
    include: {
      matters: { select: { id: true, status: true, budget: true, currentSpend: true } },
      invoices: {
        include: {
          lineItems: { select: { flagStatus: true, hours: true, amount: true, rate: true } },
        },
      },
    },
  });

  return firms.map((f) => {
    const ytdSpend = f.invoices
      .filter((i) => i.status !== "REJECTED")
      .reduce((s, i) => s + i.totalAmount, 0);
    const activeMatters = f.matters.filter((m) => m.status === "OPEN").length;
    const allLines = f.invoices.flatMap((i) => i.lineItems);
    const cleanLines = allLines.filter((l) => l.flagStatus === "CLEAN").length;
    const compliance = allLines.length ? (cleanLines / allLines.length) * 100 : 100;
    const totalHours = allLines.reduce((s, l) => s + l.hours, 0);
    const totalBilled = allLines.reduce((s, l) => s + l.amount, 0);
    const blended = totalHours ? totalBilled / totalHours : 0;

    const budgetAdherence = f.matters.length
      ? f.matters.filter((m) => m.currentSpend <= m.budget).length / f.matters.length
      : 1;

    // 1-5 star score weighting compliance, blended rate (lower better), budget adherence
    const complianceScore = compliance / 100;
    const rateScore = Math.max(0, Math.min(1, 1 - (blended - 500) / 700));
    const rating = +(((complianceScore + rateScore + budgetAdherence) / 3) * 5).toFixed(1);

    return {
      id: f.id,
      name: f.name,
      city: f.city,
      amLawRanking: f.amLawRanking,
      ytdSpend,
      activeMatters,
      compliance,
      blended,
      rating,
    };
  });
}

export async function getFirmDetail(firmId: string) {
  const firm = await prisma.lawFirm.findUnique({
    where: { id: firmId },
    include: {
      timekeepers: {
        include: {
          lineItems: { select: { hours: true, rate: true, amount: true } },
        },
      },
      matters: true,
      invoices: {
        include: { lineItems: true },
      },
    },
  });
  if (!firm) return null;

  const timekeepers = firm.timekeepers.map((t) => {
    const hours = t.lineItems.reduce((s, l) => s + l.hours, 0);
    const total = t.lineItems.reduce((s, l) => s + l.amount, 0);
    const billedHours = t.lineItems.filter((l) => l.hours > 0);
    const avgRate = billedHours.length
      ? billedHours.reduce((s, l) => s + l.rate, 0) / billedHours.length
      : t.negotiatedRate;
    const variance = avgRate - t.negotiatedRate;
    return {
      id: t.id,
      name: t.name,
      title: t.title,
      negotiatedRate: t.negotiatedRate,
      avgBilledRate: avgRate,
      variance,
      hours,
      total,
    };
  });

  const allLines = firm.invoices.flatMap((i) => i.lineItems);
  const total = allLines.length || 1;
  const breakdown = {
    clean: allLines.filter((l) => l.flagStatus === "CLEAN").length,
    warning: allLines.filter((l) => l.flagStatus === "WARNING").length,
    violation: allLines.filter((l) => l.flagStatus === "VIOLATION").length,
  };

  const violationsByReason: Record<string, number> = {};
  for (const l of allLines) {
    if (l.flagReason) {
      violationsByReason[l.flagReason] = (violationsByReason[l.flagReason] || 0) + 1;
    }
  }
  const topViolations = Object.entries(violationsByReason)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([reason, count]) => ({ reason, count }));

  // Quarterly blended rate (8 quarters)
  const now = new Date();
  const quarters: { quarter: string; rate: number }[] = [];
  for (let q = 7; q >= 0; q--) {
    const start = new Date(now.getFullYear(), now.getMonth() - q * 3 - 2, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - q * 3 + 1, 0);
    const qLines = firm.invoices
      .filter((i) => i.submittedDate >= start && i.submittedDate <= end)
      .flatMap((i) => i.lineItems);
    const h = qLines.reduce((s, l) => s + l.hours, 0);
    const t = qLines.reduce((s, l) => s + l.amount, 0);
    quarters.push({
      quarter: `Q${Math.floor(start.getMonth() / 3) + 1} '${String(start.getFullYear()).slice(2)}`,
      rate: h ? +(t / h).toFixed(0) : 0,
    });
  }

  return { firm, timekeepers, breakdown, total, topViolations, quarters };
}
