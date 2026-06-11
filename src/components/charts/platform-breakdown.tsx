"use client";

import type { PlatformStat } from "@/types";
import { PLATFORM_MAP } from "@/lib/constants";
import { PlatformIcon } from "@/components/platform-icon";

function formatNum(n: number): string {
  if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(1)}亿`;
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}万`;
  return n.toLocaleString();
}

export function PlatformBreakdown({ stats }: { stats: PlatformStat[] }) {
  const sorted = [...stats].sort((a, b) => b.total - a.total);
  const max = Math.max(1, ...sorted.map((s) => s.total));

  return (
    <div className="flex flex-col gap-3.5">
      {sorted.map((s) => {
        const meta = PLATFORM_MAP[s.platform];
        const pct = (s.total / max) * 100;
        return (
          <div key={s.platform} className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-sm">
              <PlatformIcon platform={s.platform} size="xs" />
              <span className="font-medium">{meta.name}</span>
              <span className="ml-auto tabular-nums text-muted-foreground">
                {formatNum(s.total)} 条 · {formatNum(s.engagement)} 互动
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary/60">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${pct}%`,
                  backgroundColor: meta.color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
