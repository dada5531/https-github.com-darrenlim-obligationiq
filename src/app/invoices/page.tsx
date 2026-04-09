import { prisma } from "@/lib/prisma";
import { getDemoCompanyId } from "@/lib/queries";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { InvoiceFilters } from "@/components/invoices/InvoiceFilters";
import Link from "next/link";
import { Download } from "lucide-react";

export const dynamic = "force-dynamic";

const STATUS_VARIANT: Record<string, any> = {
  APPROVED: "success",
  PENDING: "warning",
  FLAGGED: "destructive",
  REJECTED: "secondary",
  PARTIALLY_APPROVED: "info",
};

interface PageProps {
  searchParams: {
    status?: string;
    firm?: string;
    type?: string;
  };
}

export default async function InvoicesPage({ searchParams }: PageProps) {
  const companyId = await getDemoCompanyId();
  const { status, firm, type } = searchParams;

  const where: any = { companyId };
  if (status && status !== "ALL") where.status = status;
  if (firm && firm !== "ALL") where.lawFirmId = firm;
  if (type && type !== "ALL") where.matter = { type };

  const [invoices, firms] = await Promise.all([
    prisma.invoice.findMany({
      where,
      orderBy: { submittedDate: "desc" },
      include: {
        lawFirm: { select: { id: true, name: true } },
        matter: { select: { id: true, title: true, type: true } },
        lineItems: { select: { flagStatus: true } },
      },
    }),
    prisma.lawFirm.findMany({ where: { companyId }, select: { id: true, name: true } }),
  ]);

  const totalAmount = invoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalFlags = invoices.reduce(
    (s, i) => s + i.lineItems.filter((l) => l.flagStatus !== "CLEAN").length,
    0,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-500">Invoices</h1>
          <p className="text-sm text-slate-500">
            AI-analyzed e-bills with flag explanations and recommended adjustments.
          </p>
        </div>
        <a
          href="/api/invoices/export"
          className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </a>
      </div>

      <InvoiceFilters firms={firms} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-xs uppercase tracking-wide text-slate-500">Total Invoices</div>
            <div className="text-2xl font-bold text-navy-500">{invoices.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-xs uppercase tracking-wide text-slate-500">Total Amount</div>
            <div className="text-2xl font-bold text-navy-500">{formatCurrency(totalAmount)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-xs uppercase tracking-wide text-slate-500">Total Flags</div>
            <div className="text-2xl font-bold text-rose-600">{totalFlags}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Invoice #</th>
                <th className="text-left px-4 py-3 font-medium">Firm</th>
                <th className="text-left px-4 py-3 font-medium">Matter</th>
                <th className="text-left px-4 py-3 font-medium">Submitted</th>
                <th className="text-right px-4 py-3 font-medium">Total</th>
                <th className="text-right px-4 py-3 font-medium">Approved</th>
                <th className="text-right px-4 py-3 font-medium">Adjusted</th>
                <th className="text-center px-4 py-3 font-medium">Flags</th>
                <th className="text-center px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center text-slate-500 py-12">
                    No invoices match the current filters.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => {
                  const flagCount = inv.lineItems.filter((l) => l.flagStatus !== "CLEAN").length;
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <Link
                          href={`/invoices/${inv.id}`}
                          className="font-medium text-teal-600 hover:underline"
                        >
                          {inv.invoiceNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{inv.lawFirm.name}</td>
                      <td className="px-4 py-3 text-slate-700 max-w-xs truncate">
                        {inv.matter.title}
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {formatDate(inv.submittedDate)}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-700">
                        {formatCurrency(inv.totalAmount)}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-700">
                        {formatCurrency(inv.approvedAmount)}
                      </td>
                      <td className="px-4 py-3 text-right text-rose-600">
                        {inv.adjustmentAmount > 0 ? `-${formatCurrency(inv.adjustmentAmount)}` : "—"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {flagCount > 0 ? (
                          <Badge variant="destructive">{flagCount}</Badge>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant={STATUS_VARIANT[inv.status] || "secondary"}>
                          {inv.status}
                        </Badge>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
