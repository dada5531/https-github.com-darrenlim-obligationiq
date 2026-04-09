"use client";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

export function CrossFirmRadar({ data }: { data: { dimension: string; value: number }[] }) {
  return (
    <div className="h-56">
      <ResponsiveContainer>
        <RadarChart data={data}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 10, fill: "#475569" }} />
          <PolarRadiusAxis tick={false} domain={[0, 100]} axisLine={false} />
          <Radar
            name="Score"
            dataKey="value"
            stroke="#0D7377"
            fill="#0D7377"
            fillOpacity={0.3}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
