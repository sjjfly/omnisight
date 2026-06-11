"use client";

import * as React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

import type { SentimentDistribution, Sentiment } from "@/types";
import { SENTIMENT_META } from "@/lib/constants";

export function SentimentChart({
  sentiment,
}: {
  sentiment: SentimentDistribution;
}) {
  const data = React.useMemo(
    () =>
      (
        [
          { key: "positive", value: sentiment.positive },
          { key: "neutral", value: sentiment.neutral },
          { key: "negative", value: sentiment.negative },
        ] as { key: Sentiment; value: number }[]
      ).filter((d) => d.value > 0),
    [sentiment]
  );

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="key"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={2}
              stroke="none"
              startAngle={90}
              endAngle={-270}
              isAnimationActive
              animationDuration={700}
            >
              {data.map((d) => (
                <Cell key={d.key} fill={SENTIMENT_META[d.key].color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold tabular-nums text-emerald-500">
            {sentiment.positive}%
          </span>
          <span className="text-xs text-muted-foreground">正向情绪</span>
        </div>
      </div>

      <div className="flex w-full flex-col gap-2">
        {(["positive", "neutral", "negative"] as Sentiment[]).map((key) => (
          <div key={key} className="flex items-center gap-2 text-sm">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: SENTIMENT_META[key].color }}
            />
            <span className="text-muted-foreground">
              {SENTIMENT_META[key].label}
            </span>
            <span className="ml-auto font-semibold tabular-nums">
              {sentiment[key]}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
