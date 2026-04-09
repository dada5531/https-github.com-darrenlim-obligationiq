import {
  getBudgetAlerts,
  getDashboardMetrics,
  getMonthlySpendByFirm,
  getSpendByMatterType,
  getUpcomingObligations,
} from "@/lib/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { MonthlySpendChart } from "@/components/dashboard/MonthlySpendChart";
import { SpendByTypeChart } from "@/components/dashboard/SpendByTypeChart";
import { BudgetAlerts } from "@/components/dashboard/BudgetAlerts";
import { ObligationsTimeline } from "@/components/dashboard/ObligationsTimeline";
import { AiInsights } from "@/components/dashboard/AiInsights";
import { WalkthroughCard } from "@/components/dashboard/WalkthroughCard";
import {
  DollarSign,
  Briefcase,
  FileSearch,
  Flag,
  Clock,
  TrendingUp,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [metrics, monthly, byType, alerts, obligations] = await Promise.all([
    getDashboardMetrics(),
    getMonthlySpendByFirm(),
    getSpendByMatterType(),
    getBudgetAlerts(),
    getUpcomingObligations(10),
  ]);

  const utilizationAccent: "success" | "warning" | "danger" =
    metrics.utilization < 70 ? "success" : metrics.utilization < 90 ? "warning" : "danger";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-500">Dashboard</h1>
        <p className="text-sm text-slate-500">
          Unified view of legal spend, matters, and obligations across Meridian Technologies.
        </p>
      </div>

      <WalkthroughCard />

      {/* KPI ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          label="YTD Outside Counsel"
          value={formatCurrency(metrics.ytdSpend)}
          icon={DollarSign}
          trend={{ value: metrics.ytdSpendChange, label: "vs PY" }}
        />
        <KpiCard label="Open Matters" value={String(metrics.openMatters)} icon={Briefcase} />
        <KpiCard
          label="Pending Review"
          value={String(metrics.pendingInvoices)}
          icon={FileSearch}
          accent={metrics.pendingInvoices > 10 ? "warning" : "default"}
        />
        <KpiCard
          label="Flagged Items"
          value={String(metrics.flaggedLineItems)}
          icon={Flag}
          accent={metrics.flaggedLineItems > 50 ? "danger" : "warning"}
        />
        <KpiCard
          label="Avg Days to Review"
          value={String(metrics.avgReviewDays)}
          icon={Clock}
          hint="Target: < 14 days"
        />
        <KpiCard
          label="Budget Utilization"
          value={`${metrics.utilization.toFixed(0)}%`}
          icon={TrendingUp}
          accent={utilizationAccent}
          hint={`${formatCurrency(metrics.totalSpend, { maximumFractionDigits: 0 })} of ${formatCurrency(metrics.totalBudget, { maximumFractionDigits: 0 })}`}
        />
      </div>

      {/* CHART ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Spend by Firm</CardTitle>
          </CardHeader>
          <CardContent>
            <MonthlySpendChart data={monthly.data} firms={monthly.firms} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Spend by Matter Type</CardTitle>
          </CardHeader>
          <CardContent>
            <SpendByTypeChart data={byType} />
          </CardContent>
        </Card>
      </div>

      {/* PANELS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Budget Alerts — Top 5 at Risk</CardTitle>
          </CardHeader>
          <CardContent>
            <BudgetAlerts items={alerts} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming Obligations</CardTitle>
            <div className="text-xs text-slate-500">
              Unified across invoice reviews, IP renewals, and regulatory deadlines.
            </div>
          </CardHeader>
          <CardContent>
            <ObligationsTimeline items={obligations as any} />
          </CardContent>
        </Card>
      </div>

      {/* AI INSIGHTS */}
      <div>
        <h2 className="text-sm font-semibold text-navy-500 mb-3 uppercase tracking-wide">
          AI Insights
        </h2>
        <AiInsights />
      </div>
    </div>
  );
}
