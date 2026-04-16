import Link from "next/link";
import { ArrowRight, Scale, Sparkles } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy-500 text-white">
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-teal-500/30 blur-3xl" />
        <div className="absolute top-20 right-0 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl" />
      </div>
      <div className="relative mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-teal-500 p-2">
            <Scale className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="text-lg font-semibold tracking-tight">ObligationIQ</div>
            <div className="text-[10px] uppercase tracking-widest text-teal-200">
              Legal Intelligence
            </div>
          </div>
        </div>
        <div className="mt-12 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/40 bg-teal-500/10 px-3 py-1 text-xs text-teal-100">
            <Sparkles className="h-3.5 w-3.5" />
            Powered by Claude for agentic legal ops
          </div>
          <h1 className="mt-5 text-4xl font-bold leading-tight md:text-6xl">
            Legal obligation & spend intelligence,{" "}
            <span className="text-teal-300">unified.</span>
          </h1>
          <p className="mt-6 text-lg text-navy-100 md:text-xl">
            One platform for invoices, matters, IP renewals, regulatory deadlines
            and debt covenants — with a Claude-powered agent console so Manus or
            any autonomous worker can plug straight into your ops workflow.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-md bg-teal-500 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-teal-400"
            >
              Launch demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/agent"
              className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Try the agent console
            </Link>
          </div>
          <div className="mt-6 text-xs text-navy-200">
            Synthetic data · No login · Reset anytime
          </div>
        </div>
      </div>
    </section>
  );
}
