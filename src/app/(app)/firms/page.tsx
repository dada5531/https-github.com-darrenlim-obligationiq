import { getFirmsOverview } from "@/lib/firmStats";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrencyCompact } from "@/lib/utils";
import { Star, MapPin, Building2 } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function FirmsPage() {
  const firms = await getFirmsOverview();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-500">Outside Counsel Panel</h1>
        <p className="text-sm text-slate-500">
          Performance scorecards across {firms.length} firms — sortable by spend, compliance, and rate.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {firms
          .sort((a, b) => b.ytdSpend - a.ytdSpend)
          .map((f) => (
            <Link key={f.id} href={`/firms/${f.id}`}>
              <Card className="hover:border-teal-300 transition cursor-pointer h-full">
                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-base font-semibold text-navy-500">{f.name}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3 w-3" />
                        {f.city}
                      </div>
                    </div>
                    <Badge variant="secondary">{f.amLawRanking}</Badge>
                  </div>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.round(f.rating)
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    ))}
                    <span className="text-xs text-slate-500 ml-1">{f.rating.toFixed(1)} / 5</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-slate-500">YTD Spend</div>
                      <div className="font-semibold text-navy-500">
                        {formatCurrencyCompact(f.ytdSpend)}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Active Matters</div>
                      <div className="font-semibold text-navy-500 flex items-center gap-1">
                        <Building2 className="h-3 w-3" />
                        {f.activeMatters}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Compliance</div>
                      <div
                        className={`font-semibold ${
                          f.compliance > 85
                            ? "text-emerald-600"
                            : f.compliance > 70
                              ? "text-amber-600"
                              : "text-rose-600"
                        }`}
                      >
                        {f.compliance.toFixed(0)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Blended Rate</div>
                      <div className="font-semibold text-navy-500">${f.blended.toFixed(0)}/hr</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
      </div>
    </div>
  );
}
