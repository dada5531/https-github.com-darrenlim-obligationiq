import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, LucideIcon } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  accent?: "default" | "warning" | "danger" | "success";
  hint?: string;
}

const accentMap = {
  default: "border-l-teal-500",
  warning: "border-l-amber-500",
  danger: "border-l-rose-500",
  success: "border-l-emerald-500",
};

export function KpiCard({ label, value, icon: Icon, trend, accent = "default", hint }: KpiCardProps) {
  return (
    <Card className={cn("border-l-4 p-4", accentMap[accent])}>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
          <div className="text-2xl font-bold text-navy-500">{value}</div>
          {hint ? <div className="text-xs text-slate-400">{hint}</div> : null}
          {trend ? (
            <div
              className={cn(
                "flex items-center gap-1 text-xs font-medium",
                trend.value < 0 ? "text-emerald-600" : "text-rose-600",
              )}
            >
              {trend.value < 0 ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />}
              {Math.abs(trend.value).toFixed(1)}% {trend.label}
            </div>
          ) : null}
        </div>
        <div className="rounded-lg bg-teal-50 p-2 text-teal-600">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
