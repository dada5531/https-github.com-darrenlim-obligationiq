import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const renewal = await prisma.iPRenewalWindow.findUnique({ where: { id: params.id } });
  if (!renewal) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.iPRenewalWindow.update({
    where: { id: params.id },
    data: { status: "RENEWED", renewedDate: new Date() },
  });
  if (renewal.obligationId) {
    await prisma.obligation.update({
      where: { id: renewal.obligationId },
      data: { status: "COMPLETED", completedAt: new Date() },
    });
  }
  return NextResponse.json({ ok: true });
}
