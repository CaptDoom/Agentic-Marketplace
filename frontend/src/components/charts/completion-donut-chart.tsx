"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

export function CompletionDonutChart({
  completed,
  failed
}: {
  completed: number;
  failed: number;
}) {
  const data = [
    { name: "Completed", value: completed, color: "#10B981" },
    { name: "Failed", value: failed, color: "#EF4444" }
  ];

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="value" innerRadius={70} outerRadius={95} paddingAngle={4}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            borderRadius: 18,
            border: "1px solid rgba(255,255,255,0.12)",
            background: "#111827"
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
