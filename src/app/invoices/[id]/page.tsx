import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { InvoiceLineTable } from "@/components/invoices/InvoiceLineTable";
import { InvoiceSummary } from "@/components/invoices/InvoiceSummary";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

const STATUS_VARIANT: Record<string, any> = {
  APPROVED: "success",
  PENDING: "warning",
  FLAGGED: "destructive",
  REJECTED: "secondary",
  PARTIALLY_APPROVED: "info",
};

export default async function InvoiceDetailPage({ params }: { params: { id: string } }) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: params.id },
    include: {
      lawFirm: true,
      matter: true,
      lineItems: { include: { timekeeper: true }, orderBy: { workDate: "desc" } },
    },
  });

  if (!invoice) notFound();

  const totalLine = invoice.lineItems.length;
  const cleanCount = invoice.lineItems.filter((l) => l.flagStatus === "CLEAN").length;
  const warningCount = invoice.lineItems.filter((l) => l.flagStatus === "WARNING").length;
  const violationCount = invoice.lineItems.filter((l) => l.flagStatus === "VIOLATION").length;
  const potentialSavings = invoice.lineItems
    .filter((l) => l.flagStatus === "VIOLATION")
    .reduce((s, l) => s + l.amount * 0.55, 0);
  const complianceScore = totalLine ? (cleanCount / totalLine) * 100 : 100;

  return (
    <div className="space-y-6">
      <Link
        href="/invoices"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-teal-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to invoices
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-navy-500">{invoice.invoiceNumber}</h1>
            <Badge variant={STATUS_VARIANT[invoice.status] || "secondary"}>{invoice.status}</Badge>
          </div>
          <div className="text-sm text-slate-500 mt-1">
            {invoice.lawFirm.name} · {invoice.matter.title}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Submitted {formatDate(invoice.submittedDate)}
            {invoice.reviewedDate ? ` · Reviewed ${formatDate(invoice.reviewedDate)}` : ""}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs uppercase tracking-wide text-slate-500">Total</div>
          <div className="text-2xl font-bold text-navy-500">
            {formatCurrency(invoice.totalAmount)}
          </div>
          {invoice.adjustmentAmount > 0 ? (
            <div className="text-xs text-rose-600">
              Adjusted: -{formatCurrency(invoice.adjustmentAmount)}
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Line Items ({totalLine})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <InvoiceLineTable items={invoice.lineItems as any} />
            </CardContent>
          </Card>
        </div>
        <div>
          <InvoiceSummary
            invoiceId={invoice.id}
            status={invoice.status}
            cleanCount={cleanCount}
            warningCount={warningCount}
            violationCount={violationCount}
            potentialSavings={potentialSavings}
            complianceScore={complianceScore}
            submittedDate={invoice.submittedDate}
            reviewedDate={invoice.reviewedDate}
          />
        </div>
      </div>
    </div>
  );
}
