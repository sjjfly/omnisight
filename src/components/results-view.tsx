"use client";

import { CheckCircle2, TrendingUp, PieChart, BarChart3, Rss } from "lucide-react";

import type { InsightResult, SearchParams } from "@/types";
import { PLATFORM_MAP, TIME_RANGES } from "@/lib/constants";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { InsightSummary } from "@/components/insight-summary";
import { ExportButton } from "@/components/export-button";
import { StatCards } from "@/components/stat-cards";
import { TrendChart } from "@/components/charts/trend-chart";
import { SentimentChart } from "@/components/charts/sentiment-chart";
import { PlatformBreakdown } from "@/components/charts/platform-breakdown";
import { FeedList } from "@/components/feed-list";

export function ResultsView({
  result,
  params,
}: {
  result: InsightResult;
  params: SearchParams;
}) {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* 摘要标签行 */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge className="gap-1 bg-emerald-500/15 text-emerald-500">
          <CheckCircle2 className="size-3.5" />
          洞察生成完成
        </Badge>
        {params.keywords.map((k) => (
          <Badge key={k} variant="secondary">
            {k}
          </Badge>
        ))}
        <span className="w-full text-sm text-muted-foreground sm:w-auto">
          · {params.platforms.map((p) => PLATFORM_MAP[p].name).join("、")}
          {" · "}
          {TIME_RANGES.find((t) => t.id === params.timeRange)?.name}
        </span>
        <div className="w-full sm:ml-auto sm:w-auto">
          <ExportButton result={result} />
        </div>
      </div>

      {/* AI 洞察卡片 */}
      <InsightSummary result={result} />

      {/* 概览指标 */}
      <StatCards result={result} />

      {/* 图表区：趋势 + 情绪 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="size-4 text-primary" />
              声量趋势
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TrendChart trend={result.trend} platforms={result.platforms} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <PieChart className="size-4 text-primary" />
              情绪分布
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SentimentChart sentiment={result.sentiment} />
          </CardContent>
        </Card>
      </div>

      {/* 平台声量对比 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BarChart3 className="size-4 text-primary" />
            平台声量与互动对比
          </CardTitle>
        </CardHeader>
        <CardContent>
          <PlatformBreakdown stats={result.platformStats} />
        </CardContent>
      </Card>

      {/* 实时内容信息流 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Rss className="size-4 text-primary" />
            实时内容信息流
            <span className="text-xs font-normal text-muted-foreground">
              共 {result.feeds.length} 条采样内容
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <FeedList feeds={result.feeds} />
        </CardContent>
      </Card>
    </div>
  );
}
