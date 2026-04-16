"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Building2,
  Lightbulb,
  Settings,
  Scale,
  Gavel,
  ScrollText,
  Bot,
} from "lucide-react";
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

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden md:flex h-screen w-64 flex-col bg-navy-500 text-white sticky top-0">
      <div className="px-6 py-6 border-b border-navy-400/30">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="rounded-lg bg-teal-500 p-2">
            <Scale className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="text-lg font-semibold tracking-tight">ObligationIQ</div>
            <div className="text-[10px] uppercase tracking-widest text-teal-200">
              Legal Intelligence
            </div>
          </div>
        </Link>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname?.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-teal-600 text-white shadow-sm"
                  : "text-navy-100 hover:bg-navy-400/40 hover:text-white",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-6 py-4 border-t border-navy-400/30 text-xs text-navy-200">
        <div>Demo Environment</div>
        <div className="text-[10px] text-navy-300 mt-1">v0.1.0 MVP</div>
      </div>
    </aside>
  );
}
