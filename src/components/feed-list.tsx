"use client";

import * as React from "react";
import Image from "next/image";
import { Heart, MessageCircle, Share2, ExternalLink } from "lucide-react";

import { cn } from "@/lib/utils";
import type { FeedItem, PlatformId, Sentiment } from "@/types";
import { PLATFORM_MAP, SENTIMENT_META } from "@/lib/constants";
import { PlatformIcon } from "@/components/platform-icon";

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "刚刚";
  if (min < 60) return `${min}分钟前`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour}小时前`;
  const day = Math.floor(hour / 24);
  return `${day}天前`;
}

function formatNum(n: number): string {
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}w`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return `${n}`;
}

const SENTIMENT_CLASS: Record<Sentiment, string> = {
  positive: "bg-emerald-500/12 text-emerald-500 ring-emerald-500/20",
  neutral: "bg-slate-400/12 text-slate-400 ring-slate-400/20",
  negative: "bg-red-500/12 text-red-500 ring-red-500/20",
};

function FeedCard({ item }: { item: FeedItem }) {
  return (
    <article className="group flex flex-col gap-3 rounded-xl border border-border/70 bg-card p-4 transition-all hover:border-primary/30 hover:shadow-md">
      <div className="flex items-center gap-2.5">
        <div className="relative">
          <Image
            src={item.authorAvatar}
            alt={item.authorName}
            width={36}
            height={36}
            className="size-9 rounded-full object-cover ring-1 ring-border"
            unoptimized
          />
          <span className="absolute -bottom-1 -right-1">
            <PlatformIcon platform={item.platform} size="xs" />
          </span>
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">
            {item.authorName}
          </span>
          <span className="text-xs text-muted-foreground">
            {PLATFORM_MAP[item.platform].name} · {relativeTime(item.publishedAt)}
          </span>
        </div>
        <span
          className={cn(
            "ml-auto shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
            SENTIMENT_CLASS[item.sentiment]
          )}
        >
          {SENTIMENT_META[item.sentiment].label}
        </span>
      </div>

      <p className="line-clamp-3 text-sm leading-relaxed text-foreground/90">
        {item.summary}
      </p>

      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Heart className="size-3.5" />
          {formatNum(item.likes)}
        </span>
        <span className="inline-flex items-center gap-1">
          <MessageCircle className="size-3.5" />
          {formatNum(item.comments)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Share2 className="size-3.5" />
          {formatNum(item.shares)}
        </span>
        <a
          href={item.url ?? "#"}
          className="ml-auto inline-flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 hover:text-foreground"
        >
          查看原文
          <ExternalLink className="size-3" />
        </a>
      </div>
    </article>
  );
}

const PAGE_SIZE = 9;

export function FeedList({ feeds }: { feeds: FeedItem[] }) {
  const [activePlatform, setActivePlatform] = React.useState<
    PlatformId | "all"
  >("all");
  const [visible, setVisible] = React.useState(PAGE_SIZE);

  const platformsInFeed = React.useMemo(
    () => Array.from(new Set(feeds.map((f) => f.platform))),
    [feeds]
  );

  const filtered = React.useMemo(
    () =>
      activePlatform === "all"
        ? feeds
        : feeds.filter((f) => f.platform === activePlatform),
    [feeds, activePlatform]
  );

  React.useEffect(() => setVisible(PAGE_SIZE), [activePlatform]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <FilterChip
          active={activePlatform === "all"}
          onClick={() => setActivePlatform("all")}
        >
          全部 ({feeds.length})
        </FilterChip>
        {platformsInFeed.map((p) => (
          <FilterChip
            key={p}
            active={activePlatform === p}
            onClick={() => setActivePlatform(p)}
          >
            {PLATFORM_MAP[p].name}
          </FilterChip>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.slice(0, visible).map((item) => (
          <FeedCard key={item.id} item={item} />
        ))}
      </div>

      {visible < filtered.length && (
        <button
          onClick={() => setVisible((v) => v + PAGE_SIZE)}
          className="mx-auto rounded-full border border-border bg-card px-5 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          加载更多（剩余 {filtered.length - visible} 条）
        </button>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full px-3 py-1 text-xs font-medium transition-all",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "bg-secondary/50 text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}
