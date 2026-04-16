import { FileText, Briefcase, Building2, Lightbulb, Gavel, ScrollText } from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "Invoice AI review",
    body: "Line-item scrutiny against your billing guidelines with confidence scoring and write-down recommendations.",
  },
  {
    icon: Briefcase,
    title: "Matter management",
    body: "Budget burn, velocity and firm accountability — one view across every live engagement.",
  },
  {
    icon: Building2,
    title: "Firm performance",
    body: "AmLaw segmentation, compliance score and blended-rate benchmarks to drive your next RFP.",
  },
  {
    icon: Lightbulb,
    title: "IP renewal windows",
    body: "Patent and trademark deadlines tracked through the full lifecycle with action-required surfacing.",
  },
  {
    icon: Gavel,
    title: "Regulatory calendar",
    body: "Cross-jurisdictional filings and reporting dates tied back to the obligation engine.",
  },
  {
    icon: ScrollText,
    title: "Covenant tracking",
    body: "Financial and performance covenants with quarterly test history and breach early-warning.",
  },
];

export function FeatureGrid() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-teal-600">
            Modules
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">
            Six modules, one obligation graph.
          </h2>
          <p className="mt-4 text-slate-600">
            Every deadline in the platform flows through a shared obligation
            engine so automations, alerts and the agent console see the same
            state.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md"
              >
                <div className="inline-flex rounded-lg bg-teal-50 p-2 text-teal-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mt-4 text-lg font-semibold text-slate-900">{f.title}</div>
                <p className="mt-2 text-sm text-slate-600">{f.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
