import { notFound } from "next/navigation";
import { getFirmDetail, getFirmsOverview } from "@/lib/firmStats";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatCurrencyCompact } from "@/lib/utils";
import { ArrowLeft, Star } from "lucide-react";
import Link from "next/link";
import { ComplianceDonut } from "@/components/firms/ComplianceDonut";
import { BlendedRateChart } from "@/components/firms/BlendedRateChart";
import { CrossFirmRadar } from "@/components/firms/CrossFirmRadar";
import { CrossFirmBar } from "@/components/firms/CrossFirmBar";
import { PrintButton } from "@/components/firms/PrintButton";

export const dynamic = "force-dynamic";

export default async function FirmDetailPage({ params }: { params: { id: string } }) {
  const detail = await getFirmDetail(params.id);
  if (!detail) notFound();
  const overview = await getFirmsOverview();
  const me = overview.find((f) => f.id === params.id);
  if (!me) notFound();

  const { firm, timekeepers, breakdown, total, topViolations, quarters } = detail;
  const compliancePct = (breakdown.clean / total) * 100;

  // Cross-firm benchmarks
  const avgBlended = overview.reduce((s, f) => s + f.blended, 0) / overview.length;
  const ratePctVsAvg = ((me.blended - avgBlended) / avgBlended) * 100;

  // Radar dimensions normalized 0-100
  const radar = [
    {
      dimension: "Rate Competitiveness",
      value: Math.max(0, 100 - ((me.blended - 500) / 700) * 100),
    },
    { dimension: "Billing Compliance", value: me.compliance },
    {
      dimension: "Budget Adherence",
      value: Math.max(0, 100 - Math.abs(50 - me.compliance)),
    },
    {
      dimension: "Staffing Efficiency",
      value: 100 - Math.min(100, (timekeepers.filter((t) => t.title === "PARTNER").reduce((s, t) => s + t.hours, 0) / Math.max(1, timekeepers.reduce((s, t) => s + t.hours, 0))) * 200),
    },
    { dimension: "Matter Velocity", value: Math.min(100, 60 + me.activeMatters * 4) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between no-print">
        <Link
          href="/firms"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-teal-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to firms
        </Link>
        <PrintButton />
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-500">{firm.name}</h1>
          <div className="text-sm text-slate-500 mt-1">
            {firm.city} · {firm.amLawRanking}
          </div>
          <div className="flex items-center gap-1 mt-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < Math.round(me.rating) ? "fill-amber-400 text-amber-400" : "text-slate-300"
                }`}
              />
            ))}
            <span className="text-xs text-slate-500 ml-1">{me.rating.toFixed(1)} overall</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Card className="px-4 py-3">
            <div className="text-[10px] uppercase tracking-wide text-slate-500">YTD Spend</div>
            <div className="text-lg font-bold text-navy-500">{formatCurrencyCompact(me.ytdSpend)}</div>
          </Card>
          <Card className="px-4 py-3">
            <div className="text-[10px] uppercase tracking-wide text-slate-500">Compliance</div>
            <div className="text-lg font-bold text-navy-500">{compliancePct.toFixed(0)}%</div>
          </Card>
          <Card className="px-4 py-3">
            <div className="text-[10px] uppercase tracking-wide text-slate-500">Blended Rate</div>
            <div className="text-lg font-bold text-navy-500">${me.blended.toFixed(0)}</div>
          </Card>
        </div>
      </div>

      {/* RATE ANALYSIS */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Rate Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-xs text-slate-500">
            This firm's blended rate is{" "}
            <span className={ratePctVsAvg > 0 ? "text-rose-600 font-semibold" : "text-emerald-600 font-semibold"}>
              {Math.abs(ratePctVsAvg).toFixed(1)}% {ratePctVsAvg > 0 ? "above" : "below"}
            </span>{" "}
            the panel average for similar work.
          </div>
          <BlendedRateChart data={quarters} />
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-2">Name</th>
                <th className="text-left px-4 py-2">Title</th>
                <th className="text-right px-4 py-2">Negotiated</th>
                <th className="text-right px-4 py-2">Avg Billed</th>
                <th className="text-right px-4 py-2">Variance</th>
                <th className="text-right px-4 py-2">Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {timekeepers.map((tk) => (
                <tr key={tk.id} className={tk.variance > 0 ? "bg-rose-50/50" : ""}>
                  <td className="px-4 py-2">{tk.name}</td>
                  <td className="px-4 py-2 text-slate-600">{tk.title.replace("_", " ")}</td>
                  <td className="px-4 py-2 text-right">${tk.negotiatedRate.toFixed(0)}</td>
                  <td className="px-4 py-2 text-right">${tk.avgBilledRate.toFixed(0)}</td>
                  <td
                    className={`px-4 py-2 text-right font-medium ${
                      tk.variance > 0 ? "text-rose-600" : "text-emerald-600"
                    }`}
                  >
                    {tk.variance > 0 ? "+" : ""}${tk.variance.toFixed(0)}
                  </td>
                  <td className="px-4 py-2 text-right text-slate-600">{tk.hours.toFixed(0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* COMPLIANCE */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Billing Compliance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ComplianceDonut breakdown={breakdown} />
            <div>
              <div className="text-xs font-semibold uppercase text-slate-500 mb-2">
                Top Violation Types
              </div>
              <ul className="space-y-2">
                {topViolations.length === 0 ? (
                  <li className="text-xs text-slate-500">No violations recorded.</li>
                ) : (
                  topViolations.map((v) => (
                    <li
                      key={v.reason}
                      className="flex items-center justify-between text-sm border-b border-slate-100 pb-1"
                    >
                      <span className="text-slate-700">{v.reason.replace("_", " ")}</span>
                      <Badge variant="destructive">{v.count}</Badge>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* MATTER PERFORMANCE */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Matter Performance</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-2">Matter</th>
                <th className="text-left px-4 py-2">Type</th>
                <th className="text-right px-4 py-2">Budget</th>
                <th className="text-right px-4 py-2">Actual</th>
                <th className="text-right px-4 py-2">Variance</th>
                <th className="text-center px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {firm.matters.map((m) => {
                const variance = m.currentSpend - m.budget;
                return (
                  <tr key={m.id}>
                    <td className="px-4 py-2 max-w-xs truncate">
                      <Link className="text-teal-600 hover:underline" href={`/matters/${m.id}`}>
                        {m.title}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-slate-600">{m.type}</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(m.budget)}</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(m.currentSpend)}</td>
                    <td
                      className={`px-4 py-2 text-right font-medium ${
                        variance > 0 ? "text-rose-600" : "text-emerald-600"
                      }`}
                    >
                      {variance > 0 ? "+" : ""}
                      {formatCurrency(variance)}
                    </td>
                    <td className="px-4 py-2 text-center">
                      <Badge variant="secondary">{m.status}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* CROSS-FIRM BENCHMARKING */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cross-Firm Benchmarking</CardTitle>
          <div className="text-xs text-slate-500">
            All comparisons use only your panel data — no external benchmarks required.
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <div className="text-xs font-semibold uppercase text-slate-500 mb-2">
                Blended rate vs panel
              </div>
              <CrossFirmBar data={overview.map((f) => ({ name: f.name, value: f.blended }))} highlight={firm.name} />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase text-slate-500 mb-2">
                Performance radar
              </div>
              <CrossFirmRadar data={radar} />
            </div>
          </div>
          <div className="mt-4 rounded-md border border-teal-200 bg-teal-50/40 p-4 text-sm text-teal-900">
            Based on your panel data, <span className="font-semibold">{firm.name}</span> ranks{" "}
            <span className="font-semibold">
              #{overview.sort((a, b) => b.rating - a.rating).findIndex((f) => f.id === firm.id) + 1}{" "}
              of {overview.length}
            </span>{" "}
            firms on overall value. Strengths: {compliancePct > 80 ? "billing compliance" : "matter velocity"}. Watch areas:{" "}
            {ratePctVsAvg > 0 ? "rate creep, partner-heavy staffing" : "panel utilization"}.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
