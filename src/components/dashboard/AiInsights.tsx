import { Sparkles, TrendingUp, AlertTriangle, ShieldAlert } from "lucide-react";
import { Card } from "@/components/ui/card";

const insights = [
  {
    icon: TrendingUp,
    accent: "border-l-amber-500",
    title: "Rate creep detected",
    body: "Kirkland & Sterling's blended rate has increased 12% over 6 months without rate card changes.",
  },
  {
    icon: AlertTriangle,
    accent: "border-l-rose-500",
    title: "Patent renewals at risk",
    body: "3 patent renewal deadlines in the next 30 days — estimated $2.1M in portfolio value at risk.",
  },
  {
    icon: ShieldAlert,
    accent: "border-l-rose-500",
    title: "Duplicate billing",
    body: "Duplicate billing detected: 2 associates billed 4.5 hours each for the same deposition prep on Matter #2024-0847.",
  },
  {
    icon: Sparkles,
    accent: "border-l-amber-500",
    title: "Compliance overdue",
    body: "Regulatory compliance review for SOX 404 is 8 days overdue.",
  },
];

export function AiInsights() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {insights.map((i) => {
        const Icon = i.icon;
        return (
          <Card key={i.title} className={`border-l-4 p-4 ${i.accent}`}>
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-teal-50 p-2 text-teal-600">
                <Icon className="h-4 w-4" />
              </div>
              <div className="space-y-1">
                <div className="text-sm font-semibold text-navy-500">{i.title}</div>
                <div className="text-xs text-slate-600 leading-relaxed">{i.body}</div>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
