import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { FileText, Lightbulb, Gavel, DollarSign, AlertOctagon } from "lucide-react";
import { formatDate, daysUntil } from "@/lib/utils";

const ICONS: Record<string, any> = {
  INVOICE_REVIEW: FileText,
  IP_RENEWAL: Lightbulb,
  REGULATORY: Gavel,
  BUDGET_REVIEW: DollarSign,
  CONTRACT: AlertOctagon,
  BILLING_DISPUTE: AlertOctagon,
};

const PRIORITY_VARIANT: Record<string, any> = {
  CRITICAL: "destructive",
  HIGH: "warning",
  MEDIUM: "info",
  LOW: "secondary",
};

interface Obligation {
  id: string;
  type: string;
  title: string;
  dueDate: Date | string;
  status: string;
  priority: string;
  assignedTo?: { name: string } | null;
}

export function ObligationsTimeline({ items }: { items: Obligation[] }) {
  if (!items.length) {
    return (
      <div className="text-sm text-slate-500 py-12 text-center">
        You're all caught up. No upcoming obligations.
      </div>
    );
  }
  return (
    <ul className="divide-y divide-slate-100">
      {items.map((o) => {
        const Icon = ICONS[o.type] || AlertOctagon;
        const days = daysUntil(o.dueDate);
        const overdue = o.status === "OVERDUE" || days < 0;
        const countdown = overdue
          ? `OVERDUE by ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}`
          : days === 0
            ? "Due today"
            : `Due in ${days} day${days === 1 ? "" : "s"}`;
        const href =
          o.type === "IP_RENEWAL"
            ? "/ip-renewals"
            : o.type === "INVOICE_REVIEW"
              ? "/invoices"
              : o.type === "REGULATORY"
                ? "/regulatory"
                : "/matters";
        return (
          <li key={o.id} className="flex items-start gap-3 py-3">
            <div className="rounded-md bg-slate-100 p-2 text-slate-600">
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <Link href={href} className="text-sm font-medium text-navy-500 hover:text-teal-600 line-clamp-1">
                {o.title}
              </Link>
              <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                <span className={overdue ? "text-rose-600 font-semibold" : ""}>{countdown}</span>
                <span className="text-slate-300">·</span>
                <span>{formatDate(o.dueDate)}</span>
                {o.assignedTo ? (
                  <>
                    <span className="text-slate-300">·</span>
                    <span>{o.assignedTo.name}</span>
                  </>
                ) : null}
              </div>
            </div>
            <Badge variant={PRIORITY_VARIANT[o.priority] || "secondary"}>{o.priority}</Badge>
          </li>
        );
      })}
    </ul>
  );
}
