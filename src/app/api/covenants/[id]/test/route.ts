import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordCovenantTestResult } from "@/lib/obligationEngine";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const covenant = await prisma.covenant.findUnique({ where: { id: params.id } });
  if (!covenant) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const result = await recordCovenantTestResult({
    covenantId: params.id,
    periodLabel: body.periodLabel,
    measuredValue: body.measuredValue ?? null,
    status: body.status || "COMPLIANT",
    notes: body.notes,
  });

  return NextResponse.json({ ok: true, result });
}
