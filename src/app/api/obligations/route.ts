import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDemoCompanyId } from "@/lib/queries";
import { createObligation, completeObligation, escalateOverdueObligations } from "@/lib/obligationEngine";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const type = url.searchParams.get("type");
  const status = url.searchParams.get("status");
  const priority = url.searchParams.get("priority");
  const companyId = await getDemoCompanyId();
  const where: any = { companyId };
  if (type) where.type = type;
  if (status) where.status = status;
  if (priority) where.priority = priority;
  const obligations = await prisma.obligation.findMany({
    where,
    orderBy: [{ priority: "desc" }, { dueDate: "asc" }],
    include: { assignedTo: true },
  });
  return NextResponse.json(obligations);
}

export async function POST(req: Request) {
  const body = await req.json();
  const companyId = await getDemoCompanyId();
  const created = await createObligation({
    companyId,
    type: body.type,
    title: body.title,
    description: body.description,
    dueDate: new Date(body.dueDate),
    priority: body.priority || "MEDIUM",
    assignedToId: body.assignedToId || null,
  });
  return NextResponse.json(created);
}

export async function PATCH(req: Request) {
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "id required" }, { status: 400 });

  if (body.status === "COMPLETED") {
    const updated = await completeObligation(body.id);
    return NextResponse.json(updated);
  }

  const updated = await prisma.obligation.update({
    where: { id: body.id },
    data: {
      status: body.status,
      priority: body.priority,
    },
  });
  return NextResponse.json(updated);
}

// Manual sweep endpoint — used by the Alerts bell "Refresh" button and by the
// Reset Demo Data action in settings.
export async function PUT() {
  const companyId = await getDemoCompanyId();
  const summary = await escalateOverdueObligations(companyId);
  return NextResponse.json(summary);
}
