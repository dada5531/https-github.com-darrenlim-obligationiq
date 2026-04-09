import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const unreadOnly = url.searchParams.get("unread") === "true";
  const alerts = await prisma.alert.findMany({
    where: unreadOnly ? { isRead: false } : undefined,
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      obligation: { select: { type: true, title: true, dueDate: true } },
    },
  });
  return NextResponse.json(
    alerts.map((a) => ({
      id: a.id,
      type: a.type,
      severity: a.severity,
      message: a.message,
      isRead: a.isRead,
      createdAt: a.createdAt,
      obligationId: a.obligationId,
      obligationType: a.obligation?.type || null,
    })),
  );
}

export async function PATCH(req: Request) {
  const body = await req.json();
  if (body.markAllRead) {
    const res = await prisma.alert.updateMany({
      where: { isRead: false },
      data: { isRead: true },
    });
    return NextResponse.json({ updated: res.count });
  }
  if (!body.id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const updated = await prisma.alert.update({
    where: { id: body.id },
    data: { isRead: body.isRead ?? true },
  });
  return NextResponse.json(updated);
}
