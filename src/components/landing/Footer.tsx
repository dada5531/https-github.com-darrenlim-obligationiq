import Link from "next/link";
import { Scale } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-teal-500 p-1.5">
            <Scale className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">ObligationIQ</div>
            <div className="text-xs text-slate-500">Synthetic demo data · MVP v0.1</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
          <Link href="/dashboard" className="hover:text-teal-600">
            Demo
          </Link>
          <Link href="/agent" className="hover:text-teal-600">
            Agent Console
          </Link>
          <a
            href="https://github.com/darrenlim/obligationiq"
            target="_blank"
            rel="noreferrer"
            className="hover:text-teal-600"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
