"use client";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const TITLE_COLORS: Record<string, string> = {
  PARTNER: "#1E2A3A",
  SENIOR_ASSOCIATE: "#0D7377",
  ASSOCIATE: "#3FACB1",
  PARALEGAL: "#7BC8CB",
  OTHER: "#A8B8CB",
};

export function StaffingDonut({ data }: { data: { title: string; hours: number }[] }) {
  const total = data.reduce((s, d) => s + d.hours, 0);
  return (
    <div>
      <div className="h-48">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="hours" innerRadius={45} outerRadius={75} cx="50%" cy="50%">
              {data.map((d, i) => (
                <Cell key={i} fill={TITLE_COLORS[d.title] || "#A8B8CB"} />
              ))}
            </Pie>
            <Tooltip
              formatter={(v: number) => `${v.toFixed(1)} hrs`}
              contentStyle={{ borderRadius: 8, fontSize: 12 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="text-xs space-y-1">
        {data.map((d) => (
          <li key={d.title} className="flex justify-between">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-sm" style={{ background: TITLE_COLORS[d.title] }} />
              {d.title.replace("_", " ")}
            </span>
            <span>{total ? ((d.hours / total) * 100).toFixed(0) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
