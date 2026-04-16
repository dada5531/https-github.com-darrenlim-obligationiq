"use client";
import { Bell, ChevronDown, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sheet } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

interface AlertSummary {
  id: string;
  type: string;
  severity: string;
  message: string;
  createdAt: string;
  obligationId?: string | null;
  obligationType?: string | null;
}

export function TopBar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [alerts, setAlerts] = useState<AlertSummary[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const signOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const refresh = async () => {
    try {
      const data = await fetch("/api/alerts").then((r) => (r.ok ? r.json() : []));
      setAlerts(Array.isArray(data) ? data : []);
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const sweep = async () => {
    setBusy(true);
    try {
      await fetch("/api/obligations", { method: "PUT" });
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const markAllRead = async () => {
    setBusy(true);
    try {
      await fetch("/api/alerts", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ markAllRead: true }),
      });
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const unread = alerts.filter((a) => !("isRead" in a) || !(a as any).isRead).length;

  const grouped = alerts.reduce<Record<string, AlertSummary[]>>((acc, a) => {
    (acc[a.type] = acc[a.type] || []).push(a);
    return acc;
  }, {});

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div>
        <div className="text-sm font-medium text-slate-500">Meridian Technologies</div>
        <div className="text-xs text-slate-400">Legal Operations</div>
      </div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="relative rounded-md p-2 text-slate-500 hover:bg-slate-100"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {loaded && unread > 0 ? (
            <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white">
              {unread}
            </span>
          ) : null}
        </button>
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-100 text-sm font-semibold text-teal-700">
            SC
          </div>
          <div className="hidden md:block">
            <div className="text-sm font-medium text-navy-500">Sarah Chen</div>
            <div className="text-xs text-slate-500">Legal Ops Director</div>
          </div>
          <ChevronDown className="hidden md:block h-4 w-4 text-slate-400" />
        </div>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          aria-label="Sign out"
          title="Sign out"
          className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>

      <Sheet open={open} onOpenChange={setOpen} title="Alerts & Obligations">
        <div className="mb-4 flex items-center justify-between gap-2 text-xs text-slate-500">
          <span>{unread} unread · {alerts.length} total</span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={sweep} disabled={busy}>
              Sweep overdue
            </Button>
            <Button size="sm" variant="outline" onClick={markAllRead} disabled={busy || unread === 0}>
              Mark all read
            </Button>
          </div>
        </div>
        {alerts.length === 0 ? (
          <div className="text-sm text-slate-500 text-center py-12">
            <Bell className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            You're all caught up. No active alerts.
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([type, items]) => (
              <div key={type}>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
                  {type.replace("_", " ")}
                </div>
                <div className="space-y-2">
                  {items.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-lg border border-slate-200 p-3 hover:border-teal-300 transition"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="text-sm text-slate-900">{a.message}</div>
                          <div className="text-xs text-slate-400 mt-1">
                            {formatDate(a.createdAt)}
                          </div>
                        </div>
                        <Badge
                          variant={
                            a.severity === "CRITICAL"
                              ? "destructive"
                              : a.severity === "HIGH"
                                ? "warning"
                                : "secondary"
                          }
                        >
                          {a.severity}
                        </Badge>
                      </div>
                      {a.obligationType ? (
                        <div className="mt-3 flex justify-end">
                          <Link
                            href={
                              a.obligationType === "IP_RENEWAL"
                                ? "/ip-renewals"
                                : a.obligationType === "INVOICE_REVIEW"
                                  ? "/invoices"
                                  : a.obligationType === "COVENANT"
                                    ? "/covenants"
                                    : a.obligationType === "REGULATORY"
                                      ? "/regulatory"
                                      : "/dashboard"
                            }
                          >
                            <Button variant="outline" size="sm">
                              Take action
                            </Button>
                          </Link>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Sheet>
    </header>
  );
}
