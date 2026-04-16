"use client";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";

interface Props {
  data: { period: string; value: number }[];
  threshold: number;
  operator: string; // LTE or GTE
  unit: string;
}

function formatValue(v: number, unit: string) {
  if (unit === "CURRENCY") return `$${(v / 1e6).toFixed(0)}M`;
  return `${v.toFixed(2)}x`;
}

export function CovenantTrendChart({ data, threshold, operator, unit }: Props) {
  const label = operator === "LTE" ? `Max ${formatValue(threshold, unit)}` : `Min ${formatValue(threshold, unit)}`;

  return (
    <div className="h-64">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="period" tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" tickFormatter={(v) => formatValue(v, unit)} />
          <Tooltip
            formatter={(v: number) => [formatValue(v, unit), "Measured"]}
            contentStyle={{ borderRadius: 8, fontSize: 12 }}
          />
          <ReferenceLine
            y={threshold}
            stroke="#e11d48"
            strokeDasharray="6 4"
            label={{ value: label, position: "right", fill: "#e11d48", fontSize: 11 }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#0D7377"
            strokeWidth={2}
            dot={{ r: 4, fill: "#0D7377" }}
            activeDot={{ r: 6, fill: "#0D7377" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
