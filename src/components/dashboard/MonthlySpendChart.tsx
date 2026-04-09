"use client";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { formatCurrencyCompact } from "@/lib/utils";

const COLORS = ["#0D7377", "#1E2A3A", "#3FACB1", "#506F8E", "#7BC8CB", "#A8B8CB"];

export function MonthlySpendChart({ data, firms }: { data: any[]; firms: string[] }) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <YAxis
            tick={{ fontSize: 11 }}
            stroke="#94a3b8"
            tickFormatter={(v) => formatCurrencyCompact(v)}
          />
          <Tooltip
            formatter={(value: number) => formatCurrencyCompact(value)}
            contentStyle={{ borderRadius: 8, fontSize: 12 }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          {firms.map((firm, i) => (
            <Bar key={firm} dataKey={firm} stackId="a" fill={COLORS[i % COLORS.length]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
