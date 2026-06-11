"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { cn } from "@/lib/utils";
import type { PlatformId, TrendPoint } from "@/types";
import { PLATFORM_MAP } from "@/lib/constants";
import { PlatformIcon } from "@/components/platform-icon";

const AXIS_COLOR = "#8b8b96";
const GRID_COLOR = "rgba(140,140,150,0.18)";

type Row = { date: string } & Partial<Record<PlatformId, number>>;

function flatten(trend: TrendPoint[]): Row[] {
  return trend.map((pt) => ({ date: pt.date, ...pt.values }));
}

function TrendTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ dataKey: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const sorted = [...payload].sort((a, b) => b.value - a.value);
  return (
    <div className="rounded-lg border border-border bg-popover/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <div className="mb-1.5 font-medium text-foreground">{label}</div>
      <div className="flex flex-col gap-1">
        {sorted.map((p) => (
          <div key={p.dataKey} className="flex items-center gap-2">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: p.color }}
            />
            <span className="text-muted-foreground">
              {PLATFORM_MAP[p.dataKey as PlatformId]?.name ?? p.dataKey}
            </span>
            <span className="ml-auto font-semibold tabular-nums text-foreground">
              {p.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrendChart({
  trend,
  platforms,
}: {
  trend: TrendPoint[];
  platforms: PlatformId[];
}) {
  const data = React.useMemo(() => flatten(trend), [trend]);
  // 被隐藏的平台集合
  const [hidden, setHidden] = React.useState<Set<PlatformId>>(new Set());
  // 鼠标悬停高亮的平台
  const [hover, setHover] = React.useState<PlatformId | null>(null);

  const toggle = (p: PlatformId) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  };

  const visible = platforms.filter((p) => !hidden.has(p));

  return (
    <div className="flex flex-col gap-3">
      {/* 可交互图例 */}
      <div className="flex flex-wrap items-center gap-2">
        {platforms.map((p) => {
          const isHidden = hidden.has(p);
          return (
            <button
              key={p}
              type="button"
              onClick={() => toggle(p)}
              onMouseEnter={() => setHover(p)}
              onMouseLeave={() => setHover(null)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all",
                isHidden
                  ? "border-border bg-transparent text-muted-foreground/50"
                  : "border-border bg-secondary/40 text-foreground hover:border-primary/40"
              )}
            >
              <PlatformIcon platform={p} size="xs" muted={isHidden} />
              {PLATFORM_MAP[p].name}
            </button>
          );
        })}
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 12, left: -8, bottom: 0 }}
          >
            <defs>
              {platforms.map((p) => (
                <linearGradient
                  key={p}
                  id={`grad-${p}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={PLATFORM_MAP[p].color}
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="100%"
                    stopColor={PLATFORM_MAP[p].color}
                    stopOpacity={0.02}
                  />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={GRID_COLOR}
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tick={{ fill: AXIS_COLOR, fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: GRID_COLOR }}
              minTickGap={16}
            />
            <YAxis
              tick={{ fill: AXIS_COLOR, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(v: number) =>
                v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`
              }
            />
            <Tooltip
              content={<TrendTooltip />}
              cursor={{ stroke: GRID_COLOR, strokeWidth: 1 }}
            />
            {visible.map((p) => {
              const dimmed = hover !== null && hover !== p;
              return (
                <Area
                  key={p}
                  type="monotone"
                  dataKey={p}
                  stroke={PLATFORM_MAP[p].color}
                  strokeWidth={hover === p ? 3 : 2}
                  strokeOpacity={dimmed ? 0.25 : 1}
                  fill={`url(#grad-${p})`}
                  fillOpacity={dimmed ? 0.15 : 1}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  isAnimationActive
                  animationDuration={700}
                />
              );
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
