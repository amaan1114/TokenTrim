"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatUsd } from "@/utils/format";

export interface WaterfallStep {
  label: string;
  amount: number;
  kind: "total" | "saving";
}

const COLORS = { current: "#a8a396", saving: "#0f7a4d", optimized: "#14171a" };

interface Row {
  label: string;
  base: number;
  value: number;
  amount: number;
  fill: string;
  kind: WaterfallStep["kind"];
}

/** Every bar rises from $0: totals show the bill, savings show the size of each saving. */
function buildRows(steps: WaterfallStep[]): Row[] {
  return steps.map((s, i) => ({
    label: s.label,
    base: 0,
    value: s.amount,
    amount: s.amount,
    fill: s.kind === "saving" ? COLORS.saving : i === 0 ? COLORS.current : COLORS.optimized,
    kind: s.kind,
  }));
}

function compactUsd(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `$${Math.round(n / 1000)}k`;
  if (n >= 1000) return `$${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `$${Math.round(n)}`;
}

interface TipProps {
  active?: boolean;
  payload?: { payload: Row }[];
}
function ChartTip({ active, payload }: TipProps) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  return (
    <div className="rounded-control border border-rule bg-surface px-3 py-2 text-[13px] shadow-lift">
      <p className="text-ink-3">{row.label}</p>
      <p className="num font-mono font-medium text-ink">
        {row.kind === "saving" ? "−" : ""}
        {formatUsd(row.amount)}
      </p>
    </div>
  );
}

interface LabelProps {
  x?: number | string;
  y?: number | string;
  width?: number | string;
  index?: number;
}

export function WaterfallChart({ steps }: { steps: WaterfallStep[] }) {
  const rows = buildRows(steps);
  const summary = rows
    .map((r) => `${r.label}: ${r.kind === "saving" ? "minus " : ""}${formatUsd(r.amount)}`)
    .join(". ");

  return (
    <figure className="m-0">
      <div className="h-[280px] w-full sm:h-[340px]" role="img" aria-label={`Cost comparison. ${summary}`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 28, right: 8, bottom: 0, left: 0 }} barCategoryGap="22%">
            <CartesianGrid vertical={false} stroke="#e4e1d8" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={{ stroke: "#cdc9bc" }}
              tick={{ fill: "#4b5258", fontSize: 12 }}
              interval={0}
              tickMargin={10}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={44}
              tick={{ fill: "#7b8289", fontSize: 12 }}
              tickFormatter={compactUsd}
            />
            <Tooltip cursor={{ fill: "rgb(20 23 26 / 0.04)" }} content={<ChartTip />} />
            <Bar dataKey="base" stackId="w" isAnimationActive={false} legendType="none">
              {rows.map((r) => (
                <Cell key={r.label} fill="rgba(0,0,0,0)" stroke="none" />
              ))}
            </Bar>
            <Bar
              dataKey="value"
              stackId="w"
              radius={[4, 4, 0, 0]}
              isAnimationActive
              animationDuration={700}
              label={(p: LabelProps) => {
                const row = rows[p.index ?? 0];
                if (!row || p.x === undefined || p.y === undefined || p.width === undefined) return <g />;
                return (
                  <text
                    x={Number(p.x) + Number(p.width) / 2}
                    y={Number(p.y) - 8}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight={500}
                    fill={row.kind === "saving" ? "#0a5535" : "#14171a"}
                    className="num"
                  >
                    {row.amount === 0 ? "—" : `${row.kind === "saving" ? "−" : ""}${compactUsd(row.amount)}`}
                  </text>
                );
              }}
            >
              {rows.map((r) => (
                <Cell key={r.label} fill={r.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">{summary}</figcaption>
    </figure>
  );
}
