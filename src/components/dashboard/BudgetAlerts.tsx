import { Progress } from "@/components/ui/progress";
import { formatCurrencyCompact, bgFromBudgetUtilization } from "@/lib/utils";
import Link from "next/link";

interface MatterAlert {
  id: string;
  title: string;
  firm: string;
  budget: number;
  spend: number;
  projected: number;
  utilization: number;
}

export function BudgetAlerts({ items }: { items: MatterAlert[] }) {
  if (!items.length) {
    return (
      <div className="text-sm text-slate-500 py-12 text-center">
        No matters at risk. Every budget is healthy.
      </div>
    );
  }
  return (
    <ul className="space-y-4">
      {items.map((m) => (
        <li key={m.id}>
          <div className="flex items-start justify-between gap-2 mb-1">
            <Link
              href={`/matters/${m.id}`}
              className="text-sm font-medium text-navy-500 hover:text-teal-600 line-clamp-1"
            >
              {m.title}
            </Link>
            <span className="text-xs font-semibold text-slate-700">
              {m.utilization.toFixed(0)}%
            </span>
          </div>
          <div className="text-xs text-slate-500 mb-1">{m.firm}</div>
          <Progress value={Math.min(m.utilization, 100)} indicatorClassName={bgFromBudgetUtilization(m.utilization)} />
          <div className="mt-1 flex justify-between text-[11px] text-slate-500">
            <span>{formatCurrencyCompact(m.spend)} spent</span>
            <span>Budget: {formatCurrencyCompact(m.budget)}</span>
            <span>Projected: {formatCurrencyCompact(m.projected)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
