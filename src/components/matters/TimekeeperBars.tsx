"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";

const TITLE_COLORS: Record<string, string> = {
  PARTNER: "#1E2A3A",
  SENIOR_ASSOCIATE: "#0D7377",
  ASSOCIATE: "#3FACB1",
  PARALEGAL: "#7BC8CB",
  OTHER: "#A8B8CB",
};

export function TimekeeperBars({
  data,
}: {
  data: { name: string; title: string; hours: number; total: number }[];
}) {
  return (
    <div className="h-72">
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ left: 20, right: 16, top: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 11 }}
            stroke="#94a3b8"
            width={120}
          />
          <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
          <Bar dataKey="hours" radius={[0, 4, 4, 0]}>
            {data.map((d, i) => (
              <Cell key={i} fill={TITLE_COLORS[d.title] || "#A8B8CB"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
