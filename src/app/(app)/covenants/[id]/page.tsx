import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, daysUntil } from "@/lib/utils";
import Link from "next/link";
import { ArrowLeft, ScrollText } from "lucide-react";
import { CovenantTrendChart } from "@/components/covenants/CovenantTrendChart";
import { RecordTestButton } from "@/components/covenants/RecordTestButton";

export const dynamic = "force-dynamic";

type BadgeVariant = "default" | "secondary" | "success" | "warning" | "destructive" | "info" | "outline";

const STATUS_VARIANT: Record<string, BadgeVariant> = {
  COMPLIANT: "success",
  AT_RISK: "warning",
  BREACHED: "destructive",
  WAIVED: "info",
  NOT_YET_TESTED: "secondary",
};

function fmtVal(v: number, unit: string | null) {
  if (unit === "CURRENCY") return `$${(v / 1e6).toFixed(0)}M`;
  if (unit === "PERCENTAGE") return `${v.toFixed(1)}%`;
  if (unit === "RATIO") return `${v.toFixed(2)}x`;
  return String(v);
}

export default async function CovenantDetailPage({ params }: { params: { id: string } }) {
  const covenant = await prisma.covenant.findUnique({
    where: { id: params.id },
    include: {
      document: true,
      testResults: { orderBy: { testDate: "asc" } },
      obligation: true,
    },
  });
  if (!covenant) notFound();

  const isFinancial = covenant.covenantType === "FINANCIAL";
  const latestResult = covenant.testResults[covenant.testResults.length - 1];
  const days = covenant.nextTestDate ? daysUntil(covenant.nextTestDate) : null;

  // Chart data for financial covenants
  const chartData = isFinancial
    ? covenant.testResults
        .filter((r) => r.measuredValue != null)
        .map((r) => ({ period: r.periodLabel, value: r.measuredValue! }))
    : [];

  // Related obligations
  const relatedObligations = await prisma.obligation.findMany({
    where: {
      companyId: covenant.document.companyId,
      type: "COVENANT",
    },
    take: 5,
    orderBy: { dueDate: "asc" },
  });

  return (
    <div className="space-y-6">
      <Link href="/covenants" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-teal-600">
        <ArrowLeft className="h-4 w-4" />
        Back to covenants
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ScrollText className="h-3 w-3" />
            {covenant.covenantType} · {covenant.testingFrequency.replace(/_/g, " ")}
          </div>
          <h1 className="text-2xl font-bold text-navy-500 mt-1">{covenant.name}</h1>
          <div className="text-sm text-slate-500 mt-1">
            {covenant.document.title} — {covenant.document.counterparty}
          </div>
        </div>
        <RecordTestButton covenantId={covenant.id} isFinancial={isFinancial} />
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="px-4 py-3">
          <div className="text-[10px] uppercase tracking-wide text-slate-500">Compliance Status</div>
          <div className="mt-1">
            <Badge
              variant={STATUS_VARIANT[covenant.complianceStatus] || "secondary"}
              className="text-sm px-3 py-1"
            >
              {covenant.complianceStatus.replace(/_/g, " ")}
            </Badge>
          </div>
        </Card>
        {isFinancial && covenant.thresholdValue != null ? (
          <Card className="px-4 py-3">
            <div className="text-[10px] uppercase tracking-wide text-slate-500">Current vs Threshold</div>
            <div className="text-lg font-bold text-navy-500 mt-1">
              {latestResult?.measuredValue != null ? fmtVal(latestResult.measuredValue, covenant.unit) : "—"}
              <span className="text-sm font-normal text-slate-400">
                {" "}/ {covenant.thresholdOperator === "LTE" ? "max" : "min"}{" "}
                {fmtVal(covenant.thresholdValue, covenant.unit)}
              </span>
            </div>
          </Card>
        ) : (
          <Card className="px-4 py-3">
            <div className="text-[10px] uppercase tracking-wide text-slate-500">Type</div>
            <div className="text-lg font-bold text-navy-500 mt-1">Performance</div>
            <div className="text-xs text-slate-500">Qualitative / milestone-based</div>
          </Card>
        )}
        <Card className="px-4 py-3">
          <div className="text-[10px] uppercase tracking-wide text-slate-500">Next Test Date</div>
          <div className="text-lg font-bold text-navy-500 mt-1">
            {covenant.nextTestDate ? formatDate(covenant.nextTestDate) : "—"}
          </div>
          {days != null ? (
            <div className="text-xs text-slate-500">
              {days >= 0 ? `in ${days} days` : `${Math.abs(days)} days overdue`}
            </div>
          ) : null}
        </Card>
      </div>

      {/* Document details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Covenant Details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <dt className="text-slate-500">Source Document</dt>
              <dd className="font-semibold text-navy-500">{covenant.document.title}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Counterparty</dt>
              <dd className="font-semibold text-navy-500">{covenant.document.counterparty}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Facility Size</dt>
              <dd className="font-semibold text-navy-500">{formatCurrency(covenant.document.principalAmount)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Maturity</dt>
              <dd className="font-semibold text-navy-500">{formatDate(covenant.document.maturityDate)}</dd>
            </div>
          </dl>
          {covenant.description ? (
            <p className="mt-4 text-sm text-slate-600">{covenant.description}</p>
          ) : null}
        </CardContent>
      </Card>

      {/* Trend chart for financial covenants */}
      {isFinancial && chartData.length >= 2 && covenant.thresholdValue != null ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Compliance Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <CovenantTrendChart
              data={chartData}
              threshold={covenant.thresholdValue}
              operator={covenant.thresholdOperator || "LTE"}
              unit={covenant.unit || "RATIO"}
            />
          </CardContent>
        </Card>
      ) : null}

      {/* Test history table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Test History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-2">Period</th>
                <th className="text-left px-4 py-2">Test Date</th>
                {isFinancial ? <th className="text-right px-4 py-2">Measured</th> : null}
                {isFinancial ? <th className="text-right px-4 py-2">Threshold</th> : null}
                <th className="text-center px-4 py-2">Status</th>
                <th className="text-left px-4 py-2">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {covenant.testResults.length === 0 ? (
                <tr>
                  <td colSpan={isFinancial ? 6 : 4} className="text-center text-slate-500 py-8 text-sm">
                    No test results on record.
                  </td>
                </tr>
              ) : (
                [...covenant.testResults].reverse().map((r) => (
                  <tr
                    key={r.id}
                    className={
                      r.status === "BREACHED" ? "bg-rose-50/60" : r.status === "AT_RISK" ? "bg-amber-50/40" : ""
                    }
                  >
                    <td className="px-4 py-2 font-medium text-navy-500">{r.periodLabel}</td>
                    <td className="px-4 py-2 text-slate-500">{formatDate(r.testDate)}</td>
                    {isFinancial ? (
                      <td className="px-4 py-2 text-right font-medium">
                        {r.measuredValue != null ? fmtVal(r.measuredValue, covenant.unit) : "—"}
                      </td>
                    ) : null}
                    {isFinancial ? (
                      <td className="px-4 py-2 text-right text-slate-500">
                        {r.thresholdValue != null ? fmtVal(r.thresholdValue, covenant.unit) : "—"}
                      </td>
                    ) : null}
                    <td className="px-4 py-2 text-center">
                      <Badge variant={STATUS_VARIANT[r.status] || "secondary"}>
                        {r.status.replace(/_/g, " ")}
                      </Badge>
                    </td>
                    <td className="px-4 py-2 text-slate-600 text-xs max-w-xs">{r.notes || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Cross-module obligations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Related Obligations</CardTitle>
          <div className="text-xs text-slate-500">
            Covenant obligations flowing through the unified engine.
          </div>
        </CardHeader>
        <CardContent>
          {relatedObligations.length === 0 ? (
            <div className="text-sm text-slate-500">No related obligations.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {relatedObligations.map((o) => (
                <li key={o.id} className="py-2 flex justify-between text-sm">
                  <span className="text-navy-500">{o.title}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">{formatDate(o.dueDate)}</span>
                    <Badge
                      variant={
                        o.status === "COMPLETED"
                          ? "success"
                          : o.status === "ESCALATED"
                            ? "destructive"
                            : o.priority === "CRITICAL"
                              ? "destructive"
                              : "secondary"
                      }
                    >
                      {o.status}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
