"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";

export function ResetDemoCard() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const run = async () => {
    if (!confirm("Re-seed the demo database? All current data will be replaced with a fresh synthetic dataset.")) {
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/demo/reset", { method: "POST" });
      const body = await res.json();
      setResult({
        ok: !!body.ok,
        message: body.message || body.error || "Done.",
      });
    } catch (err: any) {
      setResult({ ok: false, message: err?.message || "Request failed" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <RefreshCw className="h-4 w-4 text-teal-600" />
          Demo Data
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-slate-600">
          Reset the database to its original synthetic state. Use this between demos.
        </p>
        <Button onClick={run} disabled={busy} variant="outline" size="sm">
          {busy ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Resetting…
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Reset Demo Data
            </>
          )}
        </Button>
        {result ? (
          <div
            className={`flex items-start gap-2 rounded-md border p-3 text-xs ${
              result.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {result.ok ? <CheckCircle2 className="h-4 w-4 mt-0.5" /> : <AlertTriangle className="h-4 w-4 mt-0.5" />}
            <div>{result.message}</div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
