"use client";

import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatUsd } from "@/utils/format";

export interface ModelCostRow {
  name: string;
  cost: number;
  current: boolean;
}

export function ModelCostChart({ rows }: { rows: ModelCostRow[] }) {
  return (
    <div
      className="w-full"
      style={{ height: rows.length * 44 + 16 }}
      role="img"
      aria-label={`Monthly cost by model. ${rows.map((r) => `${r.name}: ${formatUsd(r.cost)}`).join(". ")}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 72, bottom: 0, left: 0 }} barCategoryGap={10}>
          <XAxis type="number" hide domain={[0, "dataMax"]} />
          <YAxis
            type="category"
            dataKey="name"
            width={132}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#4b5258", fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: "rgb(20 23 26 / 0.04)" }}
            formatter={(v) => [formatUsd(Number(v)), "Monthly"]}
            contentStyle={{ border: "1px solid #e4e1d8", borderRadius: 8, fontSize: 13, boxShadow: "none" }}
          />
          <Bar dataKey="cost" radius={[0, 4, 4, 0]} animationDuration={700}>
            {rows.map((r) => (
              <Cell key={r.name} fill={r.current ? "#a8a396" : "#0f7a4d"} />
            ))}
            <LabelList
              dataKey="cost"
              position="right"
              formatter={(v) => formatUsd(Number(v))}
              fill="#14171a"
              fontSize={12}
              className="num"
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
