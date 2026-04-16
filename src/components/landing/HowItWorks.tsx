import { Database, BrainCircuit, Workflow } from "lucide-react";

const steps = [
  {
    icon: Database,
    title: "Ingest",
    body: "Invoices, matters, IP assets, regulatory calendars and credit agreements land in one normalized store.",
  },
  {
    icon: BrainCircuit,
    title: "Analyze",
    body: "Claude scores each line item, covenant test and renewal window, explaining the reasoning in plain English.",
  },
  {
    icon: Workflow,
    title: "Act",
    body: "Approve, flag, escalate or route through the obligation engine — or let an agent do it on your behalf.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-teal-600">
            How it works
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">
            From raw PDFs to agent-actionable intelligence.
          </h2>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="relative rounded-xl border border-slate-200 bg-white p-6">
                <div className="absolute -top-3 left-6 rounded-md bg-navy-500 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-white">
                  Step {i + 1}
                </div>
                <div className="inline-flex rounded-lg bg-navy-500 p-2 text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mt-4 text-lg font-semibold text-slate-900">{s.title}</div>
                <p className="mt-2 text-sm text-slate-600">{s.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
