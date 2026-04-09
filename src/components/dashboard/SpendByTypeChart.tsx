"use client";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatCurrencyCompact } from "@/lib/utils";

const COLORS = ["#0D7377", "#1E2A3A", "#3FACB1", "#506F8E", "#7BC8CB", "#A8B8CB"];

export function SpendByTypeChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-4">
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => formatCurrencyCompact(value)}
              contentStyle={{ borderRadius: 8, fontSize: 12 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="space-y-2">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-slate-700">
              <span
                className="h-3 w-3 rounded-sm"
                style={{ background: COLORS[i % COLORS.length] }}
              />
              {d.name}
            </span>
            <span className="font-medium text-navy-500">{formatCurrencyCompact(d.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
