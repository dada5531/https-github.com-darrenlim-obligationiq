"use client";

export const PRESETS = [
  "Summarize all flagged invoices from the last 90 days and flag the top savings opportunity.",
  "Which covenants are at risk of breach this quarter and why?",
  "Which matters are burning budget fastest? Suggest where to intervene.",
  "What IP renewals need attention in the next 60 days, and what's the total cost?",
  "Give me a one-paragraph board-meeting briefing on legal obligations right now.",
];

export function PresetChips({ onPick }: { onPick: (p: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {PRESETS.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPick(p)}
          className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700 transition-colors hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700"
        >
          {p.length > 72 ? `${p.slice(0, 72)}…` : p}
        </button>
      ))}
    </div>
  );
}
