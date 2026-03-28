"use client";

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { ChartPoint } from "@/lib/types";

export function EarningsLineChart({ data }: { data: ChartPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="earningsGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.7} />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="label" stroke="#9CA3AF" tickLine={false} axisLine={false} />
        <YAxis stroke="#9CA3AF" tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            borderRadius: 18,
            border: "1px solid rgba(255,255,255,0.12)",
            background: "#111827"
          }}
        />
        <Area type="monotone" dataKey="value" stroke="#3B82F6" fill="url(#earningsGradient)" strokeWidth={3} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
