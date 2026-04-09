"use client";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatCurrencyCompact } from "@/lib/utils";

const COLORS = ["#0D7377", "#1E2A3A", "#3FACB1"];

export function IPTypeDonut({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div>
      <div className="h-44">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={45} outerRadius={75} cx="50%" cy="50%">
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(v: number) => formatCurrencyCompact(v)}
              contentStyle={{ borderRadius: 8, fontSize: 12 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="text-xs space-y-1">
        {data.map((d, i) => (
          <li key={d.name} className="flex justify-between">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
              {d.name}
            </span>
            <span className="font-medium">{formatCurrencyCompact(d.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
