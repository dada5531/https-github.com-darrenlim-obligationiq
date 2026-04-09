"use client";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { formatCurrencyCompact } from "@/lib/utils";

export function MatterSpendChart({
  data,
  budget,
}: {
  data: { month: string; cumulative: number; actual: number; budget: number }[];
  budget: number;
}) {
  return (
    <div className="h-72">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <YAxis
            tick={{ fontSize: 11 }}
            stroke="#94a3b8"
            tickFormatter={(v) => formatCurrencyCompact(v)}
          />
          <Tooltip
            formatter={(v: number) => formatCurrencyCompact(v)}
            contentStyle={{ borderRadius: 8, fontSize: 12 }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <ReferenceLine y={budget} stroke="#ef4444" strokeDasharray="4 4" label="Budget" />
          <Line
            type="monotone"
            dataKey="cumulative"
            stroke="#0D7377"
            strokeWidth={2.5}
            name="Cumulative Spend"
            dot={{ r: 3 }}
          />
          <Line
            type="monotone"
            dataKey="actual"
            stroke="#1E2A3A"
            strokeWidth={1.5}
            name="Monthly Spend"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
