import { Sparkles } from "lucide-react";

export function DemoBanner() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-teal-200 bg-teal-50/90 backdrop-blur px-4 py-2 text-center text-xs text-teal-800 no-print">
      <span className="inline-flex items-center gap-2">
        <Sparkles className="h-3 w-3" />
        Demo Environment — ObligationIQ MVP · All data is synthetic
      </span>
    </div>
  );
}
