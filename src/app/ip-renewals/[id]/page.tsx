import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, daysUntil } from "@/lib/utils";
import Link from "next/link";
import { ArrowLeft, Lightbulb } from "lucide-react";
import { RenewButton } from "@/components/ip/RenewButton";

export const dynamic = "force-dynamic";

export default async function IPDetailPage({ params }: { params: { id: string } }) {
  const asset = await prisma.iPAsset.findUnique({
    where: { id: params.id },
    include: { renewals: { orderBy: { deadlineDate: "desc" }, include: { renewedBy: true } } },
  });
  if (!asset) notFound();

  // Cross-module: any matter mentioning a similar topic
  const relatedMatters = await prisma.matter.findMany({
    where: {
      companyId: asset.companyId,
      OR: [
        { type: "IP" },
        { title: { contains: "patent" } },
        { title: { contains: "trademark" } },
      ],
    },
    take: 3,
  });

  const days = daysUntil(asset.expiryDate);
  const replacementMultiplier = asset.type === "PATENT" ? 15 : asset.type === "TRADEMARK" ? 8 : 6;
  const replacementCost = asset.renewalCost * replacementMultiplier;

  const upcoming = asset.renewals.find((r) => r.status !== "RENEWED" && r.status !== "MISSED");
  const history = asset.renewals.filter((r) => r.status === "RENEWED");

  return (
    <div className="space-y-6">
      <Link href="/ip-renewals" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-teal-600">
        <ArrowLeft className="h-4 w-4" />
        Back to portfolio
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Lightbulb className="h-3 w-3" /> {asset.type} · {asset.jurisdiction}
          </div>
          <h1 className="text-2xl font-bold text-navy-500 mt-1">{asset.title}</h1>
          <div className="text-sm text-slate-500 mt-1 font-mono">{asset.registrationNumber}</div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Card className="px-4 py-3">
            <div className="text-[10px] uppercase tracking-wide text-slate-500">Estimated Value</div>
            <div className="text-lg font-bold text-navy-500">{formatCurrency(asset.estimatedValue)}</div>
          </Card>
          <Card className="px-4 py-3">
            <div className="text-[10px] uppercase tracking-wide text-slate-500">Renewal Cost</div>
            <div className="text-lg font-bold text-navy-500">{formatCurrency(asset.renewalCost)}</div>
          </Card>
        </div>
      </div>

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lifecycle</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4 text-xs">
            <div>
              <div className="text-slate-500">Filing</div>
              <div className="font-semibold text-navy-500">{formatDate(asset.filingDate)}</div>
            </div>
            <div>
              <div className="text-slate-500">Grant</div>
              <div className="font-semibold text-navy-500">{formatDate(asset.grantDate)}</div>
            </div>
            <div>
              <div className="text-slate-500">Next Renewal</div>
              <div className="font-semibold text-navy-500">
                {upcoming ? formatDate(upcoming.deadlineDate) : "—"}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Expiry</div>
              <div className="font-semibold text-navy-500">{formatDate(asset.expiryDate)}</div>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Badge
              variant={
                days <= 30 ? "destructive" : days <= 90 ? "warning" : "success"
              }
            >
              {days <= 30 ? "ACTION REQUIRED" : days <= 90 ? "UPCOMING" : "ACTIVE"}
            </Badge>
            <span className="text-xs text-slate-500">
              {days >= 0 ? `${days} days until next deadline` : `${Math.abs(days)} days overdue`}
            </span>
            {upcoming ? <RenewButton renewalId={upcoming.id} /> : null}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Renewal History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="text-left px-4 py-2">Deadline</th>
                  <th className="text-left px-4 py-2">Renewed</th>
                  <th className="text-right px-4 py-2">Fee</th>
                  <th className="text-left px-4 py-2">Approver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center text-slate-500 py-8 text-sm">
                      No prior renewals on record.
                    </td>
                  </tr>
                ) : (
                  history.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-2 text-slate-500">{formatDate(r.deadlineDate)}</td>
                      <td className="px-4 py-2 text-slate-700">{formatDate(r.renewedDate)}</td>
                      <td className="px-4 py-2 text-right">{formatCurrency(r.feeAmount)}</td>
                      <td className="px-4 py-2 text-slate-600">{r.renewedBy?.name || "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Replacement Cost</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-600">{formatCurrency(replacementCost)}</div>
            <div className="text-xs text-slate-500 mt-1">
              Estimated cost to re-file if this asset lapses ({replacementMultiplier}× renewal fee).
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Also on your radar</CardTitle>
          <div className="text-xs text-slate-500">
            Cross-module signal: matters that touch this portfolio area.
          </div>
        </CardHeader>
        <CardContent>
          {relatedMatters.length === 0 ? (
            <div className="text-sm text-slate-500">No related matters detected.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {relatedMatters.map((m) => (
                <li key={m.id} className="py-2 flex justify-between text-sm">
                  <Link className="text-teal-600 hover:underline" href={`/matters/${m.id}`}>
                    {m.title}
                  </Link>
                  <Badge variant="secondary">{m.type}</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
