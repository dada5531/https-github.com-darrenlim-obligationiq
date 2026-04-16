"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, LayoutDashboard, FileText, Briefcase, Building2, Lightbulb, Settings, Gavel, Scale, ScrollText, Bot } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/matters", label: "Matters", icon: Briefcase },
  { href: "/firms", label: "Firms", icon: Building2 },
  { href: "/ip-renewals", label: "IP Renewals", icon: Lightbulb },
  { href: "/regulatory", label: "Regulatory", icon: Gavel },
  { href: "/covenants", label: "Covenants", icon: ScrollText },
  { href: "/agent", label: "Agent Console", icon: Bot },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(true)}
        className="fixed top-3 left-3 z-40 rounded-md bg-navy-500 p-2 text-white shadow-lg"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>
      {open ? (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute top-0 left-0 bottom-0 w-64 bg-navy-500 text-white flex flex-col">
            <div className="flex items-center justify-between px-6 py-6 border-b border-navy-400/30">
              <Link href="/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-2">
                <div className="rounded-lg bg-teal-500 p-2">
                  <Scale className="h-5 w-5" />
                </div>
                <div className="text-lg font-semibold">ObligationIQ</div>
              </Link>
              <button onClick={() => setOpen(false)} className="rounded-md p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname?.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",
                      active ? "bg-teal-600 text-white" : "text-navy-100 hover:bg-navy-400/40",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
