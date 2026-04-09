"use client";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

export function ComplianceDonut({
  breakdown,
}: {
  breakdown: { clean: number; warning: number; violation: number };
}) {
  const data = [
    { name: "Clean", value: breakdown.clean, color: "#10b981" },
    { name: "Warning", value: breakdown.warning, color: "#f59e0b" },
    { name: "Violation", value: breakdown.violation, color: "#ef4444" },
  ];
  return (
    <div className="h-56">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" innerRadius={50} outerRadius={85} cx="50%" cy="50%" label>
            {data.map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
