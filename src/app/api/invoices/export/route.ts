import { prisma } from "@/lib/prisma";
import { getDemoCompanyId } from "@/lib/queries";

function csvEscape(value: unknown) {
  if (value === null || value === undefined) return "";
  const s = String(value);
  if (s.includes(",") || s.includes("\"") || s.includes("\n")) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

export async function GET() {
  const companyId = await getDemoCompanyId();
  const invoices = await prisma.invoice.findMany({
    where: { companyId },
    include: {
      matter: { select: { title: true, matterNumber: true, type: true } },
      lawFirm: { select: { name: true } },
      lineItems: { select: { flagStatus: true } },
    },
    orderBy: { submittedDate: "desc" },
  });

  const header = [
    "Invoice Number",
    "Law Firm",
    "Matter",
    "Matter Number",
    "Type",
    "Submitted",
    "Reviewed",
    "Status",
    "Total",
    "Approved",
    "Adjustment",
    "Line Items",
    "Flagged Items",
  ];
  const rows = invoices.map((i) => [
    i.invoiceNumber,
    i.lawFirm.name,
    i.matter.title,
    i.matter.matterNumber,
    i.matter.type,
    i.submittedDate.toISOString().slice(0, 10),
    i.reviewedDate ? i.reviewedDate.toISOString().slice(0, 10) : "",
    i.status,
    i.totalAmount.toFixed(2),
    i.approvedAmount.toFixed(2),
    i.adjustmentAmount.toFixed(2),
    i.lineItems.length,
    i.lineItems.filter((li) => li.flagStatus !== "CLEAN").length,
  ]);

  const csv = [header, ...rows].map((r) => r.map(csvEscape).join(",")).join("\n");

  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="invoices-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
