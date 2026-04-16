import { prisma } from "@/lib/prisma";
import { getDemoCompanyId } from "@/lib/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, daysUntil } from "@/lib/utils";
import Link from "next/link";
import { ScrollText, ShieldCheck, AlertTriangle, ShieldAlert, Calendar } from "lucide-react";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { ComplianceDonut } from "@/components/covenants/ComplianceDonut";

export const dynamic = "force-dynamic";

type BadgeVariant = "default" | "secondary" | "success" | "warning" | "destructive" | "info" | "outline";

const STATUS_VARIANT: Record<string, BadgeVariant> = {
  COMPLIANT: "success",
  AT_RISK: "warning",
  BREACHED: "destructive",
  WAIVED: "info",
  NOT_YET_TESTED: "secondary",
};

const TYPE_VARIANT: Record<string, BadgeVariant> = {
  FINANCIAL: "default",
  PERFORMANCE: "secondary",
};

export default async function CovenantsPage() {
  const companyId = await getDemoCompanyId();
  const documents = await prisma.covenantDocument.findMany({
    where: { companyId },
    include: {
      covenants: {
        include: { testResults: { orderBy: { testDate: "desc" }, take: 1 } },
        orderBy: { nextTestDate: "asc" },
      },
    },
  });

  const allCovenants = documents.flatMap((d) =>
    d.covenants.map((c) => ({ ...c, documentTitle: d.title, counterparty: d.counterparty })),
  );

  const compliant = allCovenants.filter((c) => c.complianceStatus === "COMPLIANT").length;
  const atRisk = allCovenants.filter((c) => c.complianceStatus === "AT_RISK").length;
  const breached = allCovenants.filter((c) => c.complianceStatus === "BREACHED").length;

  // Next test due
  const nextDue = allCovenants
    .filter((c) => c.nextTestDate && daysUntil(c.nextTestDate) >= 0)
    .sort((a, b) => daysUntil(a.nextTestDate!) - daysUntil(b.nextTestDate!))[0];
  const nextDueDays = nextDue ? daysUntil(nextDue.nextTestDate!) : null;

  // Donut data
  const statusCounts: Record<string, number> = {};
  for (const c of allCovenants) {
    statusCounts[c.complianceStatus] = (statusCounts[c.complianceStatus] || 0) + 1;
  }
  const donutData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  // Upcoming tests (next 90 days)
  const upcoming = allCovenants
    .filter((c) => c.nextTestDate && daysUntil(c.nextTestDate) >= 0 && daysUntil(c.nextTestDate) <= 90)
    .sort((a, b) => daysUntil(a.nextTestDate!) - daysUntil(b.nextTestDate!));

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-teal-200 bg-teal-50/60 p-4 text-sm text-teal-900">
        <span className="font-semibold">Platform module · </span>
        Covenant tracking runs on the same obligation engine that powers invoice review, IP renewals, and regulatory filings.
      </div>

      <div>
        <h1 className="text-2xl font-bold text-navy-500">Covenant Tracking</h1>
        <p className="text-sm text-slate-500">
          Financial and performance covenants across {documents.length} facility documents.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard label="Total Covenants" value={String(allCovenants.length)} icon={ScrollText} />
        <KpiCard label="Compliant" value={String(compliant)} icon={ShieldCheck} accent="success" />
        <KpiCard
          label="At Risk"
          value={String(atRisk)}
          icon={AlertTriangle}
          accent={atRisk > 0 ? "warning" : "success"}
        />
        <KpiCard
          label="Breached"
          value={String(breached)}
          icon={ShieldAlert}
          accent={breached > 0 ? "danger" : "success"}
        />
        <KpiCard
          label="Next Test Due"
          value={nextDueDays !== null ? `${nextDueDays}d` : "—"}
          icon={Calendar}
          accent={nextDueDays !== null && nextDueDays <= 14 ? "danger" : nextDueDays !== null && nextDueDays <= 30 ? "warning" : "default"}
          hint={nextDue ? nextDue.name : undefined}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardContent className="pt-6">
            <h2 className="text-sm font-semibold text-navy-500 mb-3">Upcoming Tests (90 days)</h2>
            {upcoming.length === 0 ? (
              <div className="text-sm text-slate-500 py-12 text-center">No tests due in the next 90 days.</div>
            ) : (
              <div className="space-y-2">
                {upcoming.map((c) => {
                  const days = daysUntil(c.nextTestDate!);
                  const widthPct = ((90 - days) / 90) * 100;
                  const color = days <= 14 ? "bg-rose-500" : days <= 30 ? "bg-amber-500" : "bg-teal-500";
                  return (
                    <div key={c.id} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <Link href={`/covenants/${c.id}`} className="text-slate-700 hover:text-teal-600 truncate max-w-xs">
                          {c.name}
                        </Link>
                        <span className="text-slate-500">in {days}d</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className={`h-full ${color}`} style={{ width: `${Math.max(widthPct, 8)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-sm font-semibold text-navy-500 mb-3">Compliance Status</h2>
            <ComplianceDonut data={donutData} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Covenant</th>
                <th className="text-left px-4 py-3">Document</th>
                <th className="text-left px-4 py-3">Type</th>
                <th className="text-left px-4 py-3">Frequency</th>
                <th className="text-right px-4 py-3">Current</th>
                <th className="text-right px-4 py-3">Threshold</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Next Test</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allCovenants.map((c) => {
                const rowBg =
                  c.complianceStatus === "BREACHED"
                    ? "bg-rose-50/60"
                    : c.complianceStatus === "AT_RISK"
                      ? "bg-amber-50/40"
                      : "";
                const latestValue = c.testResults[0]?.measuredValue;
                return (
                  <tr key={c.id} className={`${rowBg} hover:brightness-95`}>
                    <td className="px-4 py-3 max-w-xs">
                      <Link className="text-teal-600 hover:underline font-medium" href={`/covenants/${c.id}`}>
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-xs">{c.documentTitle}</td>
                    <td className="px-4 py-3">
                      <Badge variant={TYPE_VARIANT[c.covenantType] || "secondary"}>{c.covenantType}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-xs">{c.testingFrequency.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3 text-right font-medium">
                      {latestValue != null ? formatCovenantValue(latestValue, c.unit) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-500">
                      {c.thresholdValue != null
                        ? `${c.thresholdOperator === "LTE" ? "≤" : "≥"} ${formatCovenantValue(c.thresholdValue, c.unit)}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant={STATUS_VARIANT[c.complianceStatus] || "secondary"}>
                        {c.complianceStatus.replace(/_/g, " ")}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {c.nextTestDate ? (
                        <>
                          {formatDate(c.nextTestDate)}
                          <div className="text-[10px]">in {daysUntil(c.nextTestDate)}d</div>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function formatCovenantValue(v: number, unit: string | null) {
  if (unit === "CURRENCY") return `$${(v / 1e6).toFixed(0)}M`;
  if (unit === "PERCENTAGE") return `${v.toFixed(1)}%`;
  if (unit === "RATIO") return `${v.toFixed(2)}x`;
  return String(v);
}
