"use client";

import * as React from "react";
import { Search, X, Sparkles, Loader2, Plus, Check } from "lucide-react";

import { cn } from "@/lib/utils";
import { PLATFORMS, TIME_RANGES } from "@/lib/constants";
import type { PlatformId, TimeRangeId, SearchParams } from "@/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { PlatformIcon } from "@/components/platform-icon";

const SUGGESTIONS = ["咖啡", "防晒", "新能源车", "露营", "AI 手机"];

export function SearchPanel({
  isLoading,
  onGenerate,
}: {
  isLoading: boolean;
  onGenerate: (params: SearchParams) => void;
}) {
  const [keywords, setKeywords] = React.useState<string[]>(["咖啡"]);
  const [draft, setDraft] = React.useState("");
  const [platforms, setPlatforms] = React.useState<PlatformId[]>([
    "xiaohongshu",
    "douyin",
    "bilibili",
    "weibo",
  ]);
  const [timeRange, setTimeRange] = React.useState<TimeRangeId>("7d");

  const addKeyword = (value: string) => {
    const v = value.trim();
    if (!v) return;
    setKeywords((prev) => (prev.includes(v) ? prev : [...prev, v]));
    setDraft("");
  };

  const removeKeyword = (value: string) => {
    setKeywords((prev) => prev.filter((k) => k !== value));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addKeyword(draft);
    } else if (e.key === "Backspace" && !draft && keywords.length) {
      removeKeyword(keywords[keywords.length - 1]);
    }
  };

  const togglePlatform = (id: PlatformId) => {
    setPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const allSelected = platforms.length === PLATFORMS.length;
  const toggleAll = () => {
    setPlatforms(allSelected ? [] : PLATFORMS.map((p) => p.id));
  };

  const canSubmit = keywords.length > 0 && platforms.length > 0 && !isLoading;

  const handleSubmit = () => {
    if (!canSubmit) return;
    onGenerate({ keywords, platforms, timeRange });
  };

  return (
    <Card className="border-border/70 shadow-lg shadow-black/5">
      <CardContent className="flex flex-col gap-5">
        {/* 标题 */}
        <div className="flex items-center gap-2">
          <Search className="size-4 text-primary" />
          <span className="text-sm font-semibold">搜索与配置</span>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            · 输入关键词、选择平台与时间范围，一键生成跨平台 AI 洞察
          </span>
        </div>

        {/* 第一行：关键词 + 时间范围 + 生成按钮 */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          {/* 关键词 */}
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-center gap-3">
              <Label className="shrink-0">关键词</Label>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-muted-foreground">推荐：</span>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addKeyword(s)}
                    disabled={keywords.includes(s)}
                    className="inline-flex items-center gap-0.5 rounded-full border border-border bg-secondary/40 px-2 py-0.5 text-xs text-muted-foreground transition-all hover:border-primary/40 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="size-3" />
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex min-h-10 flex-wrap items-center gap-2 rounded-lg border border-input bg-transparent p-2 transition-colors focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
              {keywords.map((k) => (
                <span
                  key={k}
                  className="inline-flex animate-in fade-in zoom-in-95 items-center gap-1 rounded-md bg-primary/15 py-1 pl-2.5 pr-1 text-sm font-medium text-primary ring-1 ring-inset ring-primary/20"
                >
                  {k}
                  <button
                    type="button"
                    onClick={() => removeKeyword(k)}
                    className="rounded p-0.5 text-primary/70 transition-colors hover:bg-primary/20 hover:text-primary"
                    aria-label={`移除 ${k}`}
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              ))}
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  keywords.length
                    ? "继续添加，回车确认…"
                    : "输入关键词，回车添加…"
                }
                className="h-7 min-w-[160px] flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {/* 时间范围 */}
          <div className="flex shrink-0 flex-col gap-2">
            <Label>时间范围</Label>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-secondary/50 p-1">
              {TIME_RANGES.map((t) => {
                const active = timeRange === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTimeRange(t.id)}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-all duration-200",
                      active
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 生成按钮 */}
          <Button
            size="lg"
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="group relative h-10 shrink-0 overflow-hidden px-6 font-semibold lg:w-40"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            {isLoading ? (
              <>
                <Loader2 className="size-5 animate-spin" />
                生成中…
              </>
            ) : (
              <>
                <Sparkles className="size-5" />
                生成洞察
              </>
            )}
          </Button>
        </div>

        {/* 第二行：采集平台 */}
        <div className="flex flex-col gap-2 border-t border-border/50 pt-4 sm:flex-row sm:items-center">
          <div className="flex shrink-0 items-center gap-2">
            <Label>采集平台</Label>
            <button
              type="button"
              onClick={toggleAll}
              className="text-xs text-primary transition-opacity hover:opacity-80"
            >
              {allSelected ? "清空" : "全选"}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:ml-2">
            {PLATFORMS.map((p) => {
              const active = platforms.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => togglePlatform(p.id)}
                  className={cn(
                    "group inline-flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-sm transition-all duration-200",
                    active
                      ? "border-primary/50 bg-primary/10 shadow-sm"
                      : "border-border bg-card hover:border-border/80 hover:bg-accent/50"
                  )}
                >
                  <PlatformIcon
                    platform={p.id}
                    size="sm"
                    muted={!active}
                    className="group-hover:scale-105"
                  />
                  <span
                    className={cn(
                      "font-medium transition-colors",
                      active ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {p.name}
                  </span>
                  {active && <Check className="size-3.5 text-primary" />}
                </button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
