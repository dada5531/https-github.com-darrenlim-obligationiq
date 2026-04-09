import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatCurrencyCompact, formatDate, pct } from "@/lib/utils";
import { MatterSpendChart } from "@/components/matters/MatterSpendChart";
import { TimekeeperBars } from "@/components/matters/TimekeeperBars";
import { StaffingDonut } from "@/components/matters/StaffingDonut";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MatterDetailPage({ params }: { params: { id: string } }) {
  const matter = await prisma.matter.findUnique({
    where: { id: params.id },
    include: {
      lawFirm: { include: { timekeepers: true } },
      internalLead: true,
      invoices: {
        include: {
          lineItems: { include: { timekeeper: true } },
        },
        orderBy: { submittedDate: "asc" },
      },
    },
  });

  if (!matter) notFound();

  // Build monthly spend series
  const monthlyMap: Record<string, number> = {};
  for (const inv of matter.invoices) {
    const key = inv.submittedDate.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
    monthlyMap[key] = (monthlyMap[key] || 0) + inv.totalAmount;
  }
  const monthly: { month: string; actual: number; cumulative: number; budget: number }[] = [];
  let cumulative = 0;
  for (const [month, value] of Object.entries(monthlyMap)) {
    cumulative += value;
    monthly.push({ month, actual: value, cumulative, budget: matter.budget });
  }

  // Timekeeper aggregates
  const tkAgg: Record<
    string,
    { name: string; title: string; hours: number; total: number; effectiveRate: number; negotiatedRate: number }
  > = {};
  for (const inv of matter.invoices) {
    for (const li of inv.lineItems) {
      if (li.hours === 0) continue;
      const key = li.timekeeper.id;
      if (!tkAgg[key]) {
        tkAgg[key] = {
          name: li.timekeeper.name,
          title: li.timekeeper.title,
          hours: 0,
          total: 0,
          effectiveRate: 0,
          negotiatedRate: li.timekeeper.negotiatedRate,
        };
      }
      tkAgg[key].hours += li.hours;
      tkAgg[key].total += li.amount;
    }
  }
  for (const k of Object.keys(tkAgg)) {
    tkAgg[k].effectiveRate = tkAgg[k].hours ? tkAgg[k].total / tkAgg[k].hours : 0;
  }
  const timekeepers = Object.values(tkAgg).sort((a, b) => b.total - a.total);

  // Staffing mix
  const staffingMap: Record<string, number> = {};
  for (const tk of timekeepers) {
    staffingMap[tk.title] = (staffingMap[tk.title] || 0) + tk.hours;
  }
  const staffing = Object.entries(staffingMap).map(([title, hours]) => ({ title, hours }));

  const utilization = pct(matter.currentSpend, matter.budget);
  const monthsOpen = Math.max(
    1,
    Math.round((Date.now() - matter.openDate.getTime()) / (30 * 86400000)),
  );
  const monthlyBurn = matter.currentSpend / monthsOpen;
  const daysToExhaustion = monthlyBurn > 0
    ? Math.round(((matter.budget - matter.currentSpend) / monthlyBurn) * 30)
    : 999;

  return (
    <div className="space-y-6">
      <Link
        href="/matters"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-teal-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to matters
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs font-mono text-slate-400">{matter.matterNumber}</div>
          <h1 className="text-2xl font-bold text-navy-500">{matter.title}</h1>
          <div className="text-sm text-slate-500 mt-1">
            {matter.lawFirm.name} · Lead: {matter.internalLead?.name || "Unassigned"} ·{" "}
            <Badge variant="secondary">{matter.type}</Badge>
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Opened {formatDate(matter.openDate)}
            {matter.closeDate ? ` · Closed ${formatDate(matter.closeDate)}` : ""}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-right">
          <Card className="px-4 py-3">
            <div className="text-[10px] uppercase tracking-wide text-slate-500">Spent</div>
            <div className="text-lg font-bold text-navy-500">{formatCurrencyCompact(matter.currentSpend)}</div>
          </Card>
          <Card className="px-4 py-3">
            <div className="text-[10px] uppercase tracking-wide text-slate-500">Budget</div>
            <div className="text-lg font-bold text-navy-500">{formatCurrencyCompact(matter.budget)}</div>
          </Card>
        </div>
      </div>

      <Tabs defaultValue="spend">
        <TabsList>
          <TabsTrigger value="spend">Spend Analysis</TabsTrigger>
          <TabsTrigger value="timekeepers">Timekeeper Analysis</TabsTrigger>
          <TabsTrigger value="documents">Documents & Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="spend">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            <Card className="p-4">
              <div className="text-xs uppercase text-slate-500">Utilization</div>
              <div className="text-xl font-bold text-navy-500">{utilization.toFixed(0)}%</div>
            </Card>
            <Card className="p-4">
              <div className="text-xs uppercase text-slate-500">Monthly Burn</div>
              <div className="text-xl font-bold text-navy-500">
                {formatCurrencyCompact(monthlyBurn)}
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-xs uppercase text-slate-500">Days to Budget Exhaustion</div>
              <div className="text-xl font-bold text-navy-500">
                {daysToExhaustion < 0 ? "OVERSPENT" : daysToExhaustion < 999 ? `${daysToExhaustion} days` : "—"}
              </div>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Budget vs Actual</CardTitle>
            </CardHeader>
            <CardContent>
              <MatterSpendChart data={monthly} budget={matter.budget} />
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-base">Invoices on this matter</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="text-left px-4 py-2">Invoice #</th>
                    <th className="text-left px-4 py-2">Submitted</th>
                    <th className="text-right px-4 py-2">Amount</th>
                    <th className="text-right px-4 py-2">Running Total</th>
                    <th className="text-center px-4 py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(() => {
                    let running = 0;
                    return matter.invoices.map((inv) => {
                      running += inv.totalAmount;
                      return (
                        <tr key={inv.id} className="hover:bg-slate-50">
                          <td className="px-4 py-2">
                            <Link href={`/invoices/${inv.id}`} className="text-teal-600 hover:underline">
                              {inv.invoiceNumber}
                            </Link>
                          </td>
                          <td className="px-4 py-2 text-slate-500">
                            {formatDate(inv.submittedDate)}
                          </td>
                          <td className="px-4 py-2 text-right">{formatCurrency(inv.totalAmount)}</td>
                          <td className="px-4 py-2 text-right text-slate-600">
                            {formatCurrency(running)}
                          </td>
                          <td className="px-4 py-2 text-center">
                            <Badge variant="secondary">{inv.status}</Badge>
                          </td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timekeepers">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Hours by Timekeeper</CardTitle>
              </CardHeader>
              <CardContent>
                <TimekeeperBars data={timekeepers} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Staffing Mix</CardTitle>
              </CardHeader>
              <CardContent>
                <StaffingDonut data={staffing} />
                <div className="text-xs text-slate-500 mt-3 leading-relaxed">
                  Benchmark: typical {matter.type.toLowerCase()} staffing is 15% Partner / 40% Senior
                  Associate / 35% Associate / 10% Paralegal.
                </div>
              </CardContent>
            </Card>
          </div>
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-base">Timekeeper Detail</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="text-left px-4 py-2">Name</th>
                    <th className="text-left px-4 py-2">Title</th>
                    <th className="text-right px-4 py-2">Hours</th>
                    <th className="text-right px-4 py-2">Effective Rate</th>
                    <th className="text-right px-4 py-2">Total Billed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {timekeepers.map((tk) => {
                    const overRate = tk.effectiveRate > tk.negotiatedRate;
                    return (
                      <tr key={tk.name}>
                        <td className="px-4 py-2 text-slate-700">{tk.name}</td>
                        <td className="px-4 py-2 text-slate-600">{tk.title.replace("_", " ")}</td>
                        <td className="px-4 py-2 text-right text-slate-700">{tk.hours.toFixed(1)}</td>
                        <td
                          className={`px-4 py-2 text-right ${overRate ? "text-rose-600 font-semibold" : "text-slate-700"}`}
                        >
                          ${tk.effectiveRate.toFixed(0)}
                        </td>
                        <td className="px-4 py-2 text-right text-slate-700">
                          {formatCurrency(tk.total)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-slate-500 text-center py-12">
                Document repository and matter timeline will live here. Placeholder for product
                vision.
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
