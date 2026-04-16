import { prisma } from "@/lib/prisma";
import { getDemoCompanyId } from "@/lib/queries";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  bgFromBudgetUtilization,
  classFromBudgetUtilization,
  formatCurrencyCompact,
  pct,
} from "@/lib/utils";
import Link from "next/link";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export const dynamic = "force-dynamic";

const TYPE_COLOR: Record<string, string> = {
  LITIGATION: "bg-rose-100 text-rose-800",
  TRANSACTIONAL: "bg-sky-100 text-sky-800",
  IP: "bg-violet-100 text-violet-800",
  REGULATORY: "bg-amber-100 text-amber-800",
  EMPLOYMENT: "bg-emerald-100 text-emerald-800",
  CORPORATE: "bg-slate-100 text-slate-800",
};

export default async function MattersPage() {
  const companyId = await getDemoCompanyId();
  const matters = await prisma.matter.findMany({
    where: { companyId },
    include: { lawFirm: { select: { name: true } }, internalLead: { select: { name: true } } },
    orderBy: { openDate: "desc" },
  });

  const cards = matters.map((m) => {
    const utilization = pct(m.currentSpend, m.budget);
    const monthsOpen = Math.max(1, Math.round((Date.now() - m.openDate.getTime()) / (30 * 86400000)));
    const monthlyBurn = m.currentSpend / monthsOpen;
    const projected = m.currentSpend + monthlyBurn * 6;
    const status =
      utilization < 70 ? "On Track" : utilization < 95 ? "At Risk" : "Over Budget";
    const trend = monthlyBurn > 50_000 ? "up" : monthlyBurn < 20_000 ? "down" : "flat";
    return { matter: m, utilization, monthlyBurn, projected, status, trend };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-500">Matters</h1>
        <p className="text-sm text-slate-500">
          {matters.length} matters across the panel — sorted by budget utilization.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards
          .sort((a, b) => b.utilization - a.utilization)
          .map(({ matter: m, utilization, monthlyBurn, projected, status, trend }) => (
            <Link key={m.id} href={`/matters/${m.id}`}>
              <Card className="h-full hover:border-teal-300 transition cursor-pointer">
                <CardContent className="pt-6 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono text-slate-400">{m.matterNumber}</div>
                      <div className="text-sm font-semibold text-navy-500 line-clamp-2">
                        {m.title}
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-semibold uppercase rounded-full px-2 py-0.5 ${TYPE_COLOR[m.type] || "bg-slate-100 text-slate-800"}`}
                    >
                      {m.type}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500">
                    {m.lawFirm.name} · {m.internalLead?.name || "Unassigned"}
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600">
                        {formatCurrencyCompact(m.currentSpend)} / {formatCurrencyCompact(m.budget)}
                      </span>
                      <span className={`font-semibold ${classFromBudgetUtilization(utilization)}`}>
                        {utilization.toFixed(0)}%
                      </span>
                    </div>
                    <Progress
                      value={Math.min(utilization, 100)}
                      indicatorClassName={bgFromBudgetUtilization(utilization)}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 text-slate-600">
                      {trend === "up" ? (
                        <TrendingUp className="h-3 w-3 text-rose-500" />
                      ) : trend === "down" ? (
                        <TrendingDown className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Minus className="h-3 w-3 text-slate-400" />
                      )}
                      Burn: {formatCurrencyCompact(monthlyBurn)}/mo
                    </div>
                    <div className="text-slate-500">
                      Projected: {formatCurrencyCompact(projected)}
                    </div>
                  </div>

                  <Badge
                    variant={
                      status === "On Track" ? "success" : status === "At Risk" ? "warning" : "destructive"
                    }
                  >
                    {status}
                  </Badge>
                </CardContent>
              </Card>
            </Link>
          ))}
      </div>
    </div>
  );
}
