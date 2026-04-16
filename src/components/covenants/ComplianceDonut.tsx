"use client";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const STATUS_COLORS: Record<string, string> = {
  COMPLIANT: "#10b981",
  AT_RISK: "#f59e0b",
  BREACHED: "#e11d48",
  WAIVED: "#0ea5e9",
  NOT_YET_TESTED: "#94a3b8",
};

export function ComplianceDonut({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div>
      <div className="h-44">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={45} outerRadius={75} cx="50%" cy="50%">
              {data.map((d) => (
                <Cell key={d.name} fill={STATUS_COLORS[d.name] || "#94a3b8"} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="text-xs space-y-1">
        {data.map((d) => (
          <li key={d.name} className="flex justify-between">
            <span className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-sm"
                style={{ background: STATUS_COLORS[d.name] || "#94a3b8" }}
              />
              {d.name.replace(/_/g, " ")}
            </span>
            <span className="font-medium">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
