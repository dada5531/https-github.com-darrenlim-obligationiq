"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, X, ArrowRight } from "lucide-react";

const STORAGE_KEY = "obligationiq:walkthrough:dismissed";

const STEPS: { title: string; body: string; href: string; cta: string }[] = [
  {
    title: "1. Start at the dashboard",
    body: "Unified KPIs across spend, matters, and obligations. $12.4M YTD, 47 active matters, 18 invoices waiting on review.",
    href: "/dashboard",
    cta: "You are here",
  },
  {
    title: "2. Drill into a flagged invoice",
    body: "Open any PENDING or FLAGGED invoice to see line-item AI analysis, rate violations, block billing, and suggested write-downs.",
    href: "/invoices",
    cta: "See invoices",
  },
  {
    title: "3. Watch a matter burn down",
    body: "The matters view sorts by budget utilization. Red cards are over-budget or on track to be. Click in for the spend curve and timekeeper mix.",
    href: "/matters",
    cta: "See matters",
  },
  {
    title: "4. Cross the streams — IP renewals",
    body: "IP filings flow through the same unified Obligation engine. Missing a trademark renewal becomes an alert next to a late invoice.",
    href: "/ip-renewals",
    cta: "See IP renewals",
  },
];

export function WalkthroughCard() {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.localStorage.getItem(STORAGE_KEY)) setShow(true);
  }, []);

  if (!show) return null;

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const dismiss = () => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, "1");
    }
    setShow(false);
  };

  return (
    <div className="relative rounded-lg border border-teal-200 bg-gradient-to-r from-teal-50 via-white to-teal-50/40 p-5">
      <button
        type="button"
        onClick={dismiss}
        className="absolute top-2 right-2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        aria-label="Dismiss walkthrough"
      >
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-md bg-teal-500/10 p-2 text-teal-700">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="flex-1">
          <div className="text-xs font-semibold uppercase tracking-wide text-teal-700">Guided demo</div>
          <div className="text-sm font-semibold text-navy-500 mt-1">{current.title}</div>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">{current.body}</p>
          <div className="mt-3 flex items-center gap-2">
            {STEPS.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 w-6 rounded-full ${i === step ? "bg-teal-600" : "bg-teal-200"}`}
              />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link
              href={current.href}
              className="inline-flex items-center gap-1 rounded-md bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-700"
            >
              {current.cta}
              <ArrowRight className="h-3 w-3" />
            </Link>
            {!isLast ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={dismiss}
                className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Got it
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
