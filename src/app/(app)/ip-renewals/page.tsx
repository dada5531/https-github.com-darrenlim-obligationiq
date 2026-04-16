import { prisma } from "@/lib/prisma";
import { getDemoCompanyId } from "@/lib/queries";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatCurrencyCompact, formatDate, daysUntil } from "@/lib/utils";
import Link from "next/link";
import { Lightbulb, AlertTriangle, Calendar, ShieldCheck, DollarSign } from "lucide-react";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { IPTypeDonut } from "@/components/ip/IPTypeDonut";

export const dynamic = "force-dynamic";

const JURISDICTION_FLAG: Record<string, string> = {
  "United States": "🇺🇸",
  "European Union": "🇪🇺",
  Japan: "🇯🇵",
  "United Kingdom": "🇬🇧",
};

export default async function IPRenewalsPage() {
  const companyId = await getDemoCompanyId();
  const assets = await prisma.iPAsset.findMany({
    where: { companyId },
    include: {
      renewals: { where: { status: { in: ["UPCOMING", "ACTION_REQUIRED"] } }, orderBy: { deadlineDate: "asc" }, take: 1 },
    },
    orderBy: { expiryDate: "asc" },
  });

  const totalValue = assets.reduce((s, a) => s + a.estimatedValue, 0);
  const annualRenewalBudget = assets.reduce((s, a) => s + a.renewalCost, 0);
  let due30 = 0;
  let due90 = 0;
  let valueAtRisk = 0;
  for (const a of assets) {
    const days = daysUntil(a.expiryDate);
    if (days <= 30 && days >= 0) due30++;
    if (days <= 90 && days >= 0) {
      due90++;
      valueAtRisk += a.estimatedValue;
    }
  }

  const byType = ["PATENT", "TRADEMARK", "DESIGN"].map((t) => ({
    name: t,
    value: assets.filter((a) => a.type === t).reduce((s, a) => s + a.estimatedValue, 0),
  }));

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-teal-200 bg-teal-50/60 p-4 text-sm text-teal-900">
        <span className="font-semibold">Platform module · </span>
        This module shares ObligationIQ's unified obligation engine — the same infrastructure that
        tracks invoice deadlines, regulatory compliance, and contract obligations.
      </div>

      <div>
        <h1 className="text-2xl font-bold text-navy-500">IP Renewals</h1>
        <p className="text-sm text-slate-500">
          Active portfolio management across {assets.length} patents, trademarks, and designs.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard label="Portfolio Value" value={formatCurrencyCompact(totalValue)} icon={Lightbulb} />
        <KpiCard
          label="Due in 30 Days"
          value={String(due30)}
          icon={AlertTriangle}
          accent={due30 > 0 ? "danger" : "success"}
        />
        <KpiCard
          label="Due in 90 Days"
          value={String(due90)}
          icon={Calendar}
          accent={due90 > 0 ? "warning" : "success"}
        />
        <KpiCard label="Value at Risk" value={formatCurrencyCompact(valueAtRisk)} icon={ShieldCheck} accent="warning" />
        <KpiCard
          label="Annual Renewal Budget"
          value={formatCurrencyCompact(annualRenewalBudget)}
          icon={DollarSign}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardContent className="pt-6">
            <h2 className="text-sm font-semibold text-navy-500 mb-3">Renewals Timeline (12 mo)</h2>
            <RenewalTimeline assets={assets} />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-sm font-semibold text-navy-500 mb-3">Portfolio Value by Type</h2>
            <IPTypeDonut data={byType} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Title</th>
                <th className="text-left px-4 py-3">Type</th>
                <th className="text-left px-4 py-3">Reg #</th>
                <th className="text-left px-4 py-3">Jurisdiction</th>
                <th className="text-left px-4 py-3">Filing</th>
                <th className="text-left px-4 py-3">Expiry</th>
                <th className="text-right px-4 py-3">Value</th>
                <th className="text-right px-4 py-3">Renewal</th>
                <th className="text-center px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assets.map((a) => {
                const days = daysUntil(a.expiryDate);
                const rowBg = days <= 30 ? "bg-rose-50/60" : days <= 90 ? "bg-amber-50/40" : "";
                return (
                  <tr key={a.id} className={`${rowBg} hover:brightness-95`}>
                    <td className="px-4 py-3 max-w-xs">
                      <Link className="text-teal-600 hover:underline font-medium" href={`/ip-renewals/${a.id}`}>
                        {a.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary">{a.type}</Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {a.registrationNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {JURISDICTION_FLAG[a.jurisdiction] || ""} {a.jurisdiction}
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{formatDate(a.filingDate)}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {formatDate(a.expiryDate)}
                      <div className="text-[10px]">
                        {days >= 0 ? `in ${days} d` : `${Math.abs(days)} d ago`}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {formatCurrencyCompact(a.estimatedValue)}
                    </td>
                    <td className="px-4 py-3 text-right">{formatCurrency(a.renewalCost)}</td>
                    <td className="px-4 py-3 text-center">
                      <Badge
                        variant={
                          days <= 30
                            ? "destructive"
                            : days <= 90
                              ? "warning"
                              : "success"
                        }
                      >
                        {days <= 30 ? "ACTION REQUIRED" : days <= 90 ? "UPCOMING" : "ACTIVE"}
                      </Badge>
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

function RenewalTimeline({ assets }: { assets: any[] }) {
  const upcoming = assets
    .map((a) => ({ ...a, days: daysUntil(a.expiryDate) }))
    .filter((a) => a.days >= 0 && a.days <= 365)
    .sort((a, b) => a.days - b.days);

  if (!upcoming.length) {
    return <div className="text-sm text-slate-500 py-12 text-center">No renewals in the next 12 months.</div>;
  }

  return (
    <div className="space-y-2">
      {upcoming.map((a) => {
        const widthPct = ((365 - a.days) / 365) * 100;
        const color = a.days <= 30 ? "bg-rose-500" : a.days <= 90 ? "bg-amber-500" : "bg-teal-500";
        return (
          <div key={a.id} className="space-y-1">
            <div className="flex justify-between text-xs">
              <Link href={`/ip-renewals/${a.id}`} className="text-slate-700 hover:text-teal-600 truncate max-w-xs">
                {a.title}
              </Link>
              <span className="text-slate-500">in {a.days} d</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div className={`h-full ${color}`} style={{ width: `${Math.max(widthPct, 8)}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
