import { prisma } from "@/lib/prisma";
import { getDemoCompanyId } from "@/lib/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate, daysUntil } from "@/lib/utils";
import { Gavel, Calendar, AlertTriangle, ShieldCheck } from "lucide-react";
import { KpiCard } from "@/components/dashboard/KpiCard";

export const dynamic = "force-dynamic";

// Regulatory stub — same Obligation spine as invoice review and IP renewals.
// Uses existing REGULATORY obligations from the seed rather than introducing a
// new model for the MVP.
export default async function RegulatoryPage() {
  const companyId = await getDemoCompanyId();
  const obligations = await prisma.obligation.findMany({
    where: { companyId, type: "REGULATORY" },
    orderBy: { dueDate: "asc" },
  });

  const open = obligations.filter((o) => o.status !== "COMPLETED");
  const due30 = open.filter((o) => {
    const d = daysUntil(o.dueDate);
    return d >= 0 && d <= 30;
  }).length;
  const critical = open.filter((o) => o.priority === "CRITICAL" || o.priority === "HIGH").length;
  const completed = obligations.length - open.length;

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-teal-200 bg-teal-50/60 p-4 text-sm text-teal-900">
        <span className="font-semibold">Platform module · </span>
        Regulatory filings run on the same obligation engine that powers invoice review and IP renewals.
      </div>

      <div>
        <h1 className="text-2xl font-bold text-navy-500">Regulatory</h1>
        <p className="text-sm text-slate-500">
          Compliance filings, privacy notifications, and industry-specific deadlines.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Open Obligations" value={String(open.length)} icon={Gavel} />
        <KpiCard
          label="Due in 30 Days"
          value={String(due30)}
          icon={Calendar}
          accent={due30 > 0 ? "warning" : "success"}
        />
        <KpiCard
          label="High / Critical"
          value={String(critical)}
          icon={AlertTriangle}
          accent={critical > 0 ? "danger" : "success"}
        />
        <KpiCard label="Completed (YTD)" value={String(completed)} icon={ShieldCheck} accent="success" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filing Calendar</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Filing</th>
                <th className="text-left px-4 py-3">Description</th>
                <th className="text-left px-4 py-3">Due</th>
                <th className="text-center px-4 py-3">Priority</th>
                <th className="text-center px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {obligations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-slate-500 py-12">
                    No regulatory obligations on record yet.
                  </td>
                </tr>
              ) : (
                obligations.map((o) => {
                  const days = daysUntil(o.dueDate);
                  const rowBg = o.status === "COMPLETED" ? "" : days <= 14 ? "bg-rose-50/60" : days <= 60 ? "bg-amber-50/40" : "";
                  return (
                    <tr key={o.id} className={rowBg}>
                      <td className="px-4 py-3 font-medium text-navy-500">{o.title}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-md">{o.description || "—"}</td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {formatDate(o.dueDate)}
                        <div className="text-[10px]">
                          {o.status === "COMPLETED"
                            ? "done"
                            : days >= 0
                              ? `in ${days} d`
                              : `${Math.abs(days)} d overdue`}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge
                          variant={
                            o.priority === "CRITICAL"
                              ? "destructive"
                              : o.priority === "HIGH"
                                ? "warning"
                                : "secondary"
                          }
                        >
                          {o.priority}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge
                          variant={
                            o.status === "COMPLETED"
                              ? "success"
                              : o.status === "ESCALATED"
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {o.status}
                        </Badge>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
