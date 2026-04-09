"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Sparkles, CheckCircle2, Send, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const COLORS = ["#10b981", "#f59e0b", "#ef4444"];

interface Props {
  invoiceId: string;
  status: string;
  cleanCount: number;
  warningCount: number;
  violationCount: number;
  potentialSavings: number;
  complianceScore: number;
  submittedDate: Date;
  reviewedDate: Date | null;
}

export function InvoiceSummary({
  invoiceId,
  status,
  cleanCount,
  warningCount,
  violationCount,
  potentialSavings,
  complianceScore,
  submittedDate,
  reviewedDate,
}: Props) {
  const router = useRouter();
  const [analyzing, setAnalyzing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const data = [
    { name: "Clean", value: cleanCount },
    { name: "Warning", value: warningCount },
    { name: "Violation", value: violationCount },
  ].filter((d) => d.value > 0);

  const runAnalysis = async () => {
    setAnalyzing(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/invoices/${invoiceId}/analyze`, { method: "POST" });
      const json = await res.json();
      setMessage(json.message || "Analysis complete.");
      router.refresh();
    } catch (e) {
      setMessage("Analysis failed. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-4">
      {status === "PENDING" ? (
        <Card>
          <CardContent className="pt-6">
            <Button onClick={runAnalysis} disabled={analyzing} className="w-full">
              {analyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Run AI Analysis
                </>
              )}
            </Button>
            {message ? (
              <div className="mt-2 text-xs text-slate-500 text-center">{message}</div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Line Item Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          {data.length > 0 ? (
            <div className="h-40">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={data} cx="50%" cy="50%" innerRadius={35} outerRadius={65} dataKey="value">
                    {data.map((_, i) => (
                      <Cell key={i} fill={COLORS[i]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : null}
          <ul className="text-xs space-y-1 mt-2">
            <li className="flex justify-between">
              <span className="text-emerald-600">● Clean</span>
              <span className="font-medium">{cleanCount}</span>
            </li>
            <li className="flex justify-between">
              <span className="text-amber-600">● Warning</span>
              <span className="font-medium">{warningCount}</span>
            </li>
            <li className="flex justify-between">
              <span className="text-rose-600">● Violation</span>
              <span className="font-medium">{violationCount}</span>
            </li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-3">
          <div>
            <div className="text-xs uppercase text-slate-500">Potential Savings</div>
            <div className="text-xl font-bold text-rose-600">{formatCurrency(potentialSavings)}</div>
          </div>
          <div>
            <div className="text-xs uppercase text-slate-500">Guideline Compliance</div>
            <div className="text-xl font-bold text-navy-500">{complianceScore.toFixed(0)}%</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-2">
          <Button variant="outline" className="w-full">
            <CheckCircle2 className="h-4 w-4" /> Approve All Clean
          </Button>
          <Button variant="outline" className="w-full">
            <Send className="h-4 w-4" /> Send Back to Firm
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lifecycle</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3 text-xs">
            <li className="flex items-start gap-2">
              <div className="h-2 w-2 rounded-full bg-teal-500 mt-1" />
              <div>
                <div className="font-medium text-slate-900">Submitted</div>
                <div className="text-slate-500">{formatDate(submittedDate)}</div>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <div
                className={`h-2 w-2 rounded-full mt-1 ${reviewedDate ? "bg-teal-500" : "bg-slate-300"}`}
              />
              <div>
                <div className="font-medium text-slate-900">Reviewed</div>
                <div className="text-slate-500">
                  {reviewedDate ? formatDate(reviewedDate) : "Awaiting review"}
                </div>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <div
                className={`h-2 w-2 rounded-full mt-1 ${status === "APPROVED" ? "bg-teal-500" : "bg-slate-300"}`}
              />
              <div>
                <div className="font-medium text-slate-900">{status}</div>
              </div>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
