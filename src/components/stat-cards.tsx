"use client";

import {
  FileStack,
  Flame,
  Smile,
  Layers,
  type LucideIcon,
} from "lucide-react";

import type { InsightResult } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { useCountUp } from "@/hooks/use-count-up";

function formatNum(n: number): string {
  if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(1)}亿`;
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}万`;
  return Math.round(n).toLocaleString();
}

interface Stat {
  label: string;
  raw: number;
  format: (n: number) => string;
  icon: LucideIcon;
  accent: string;
}

function AnimatedValue({
  raw,
  format,
}: {
  raw: number;
  format: (n: number) => string;
}) {
  const v = useCountUp(raw);
  return <span className="truncate text-xl font-bold tabular-nums">{format(v)}</span>;
}

export function StatCards({ result }: { result: InsightResult }) {
  const stats: Stat[] = [
    {
      label: "全网内容总量",
      raw: result.totalCount,
      format: formatNum,
      icon: FileStack,
      accent: "text-sky-500 bg-sky-500/12",
    },
    {
      label: "总互动量",
      raw: result.totalEngagement,
      format: formatNum,
      icon: Flame,
      accent: "text-orange-500 bg-orange-500/12",
    },
    {
      label: "正向情绪占比",
      raw: result.sentiment.positive,
      format: (n) => `${Math.round(n)}%`,
      icon: Smile,
      accent: "text-emerald-500 bg-emerald-500/12",
    },
    {
      label: "覆盖平台",
      raw: result.platforms.length,
      format: (n) => `${Math.round(n)} 个`,
      icon: Layers,
      accent: "text-violet-500 bg-violet-500/12",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {stats.map((s) => (
        <Card key={s.label} className="transition-shadow hover:shadow-md">
          <CardContent className="flex items-center gap-3">
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${s.accent}`}
            >
              <s.icon className="size-5" />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="text-xs text-muted-foreground">{s.label}</span>
              <AnimatedValue raw={s.raw} format={s.format} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
