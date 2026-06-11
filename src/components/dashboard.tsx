"use client";

import * as React from "react";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";

import type { InsightResult, SearchParams } from "@/types";
import { PLATFORM_MAP } from "@/lib/constants";
import { fetchInsights } from "@/services/api";
import { SearchPanel } from "@/components/search-panel";
import { LoadingInsights } from "@/components/loading-insights";
import { EmptyState } from "@/components/empty-state";
import { ResultsView } from "@/components/results-view";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Status = "idle" | "loading" | "done" | "error";

const MIN_LOADING_MS = 3000;

export function Dashboard() {
  const [status, setStatus] = React.useState<Status>("idle");
  const [params, setParams] = React.useState<SearchParams | null>(null);
  const [result, setResult] = React.useState<InsightResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const handleGenerate = async (next: SearchParams) => {
    setParams(next);
    setStatus("loading");
    setError(null);
    try {
      const [data] = await Promise.all([
        fetchInsights(next),
        new Promise((r) => setTimeout(r, MIN_LOADING_MS)),
      ]);
      setResult(data);
      setStatus("done");
      toast.success("洞察生成完成", {
        description: `已聚合 ${data.platforms
          .map((p) => PLATFORM_MAP[p].name)
          .join("、")} 共 ${data.totalCount.toLocaleString()} 条内容`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "生成洞察失败";
      setError(message);
      setStatus("error");
      toast.error("生成洞察失败", { description: message });
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <SearchPanel
        isLoading={status === "loading"}
        onGenerate={handleGenerate}
      />

      <section className="min-w-0">
        {status === "idle" && <EmptyState />}
        {status === "loading" && <LoadingInsights />}

        {status === "error" && (
          <Card className="border-destructive/40 animate-in fade-in">
            <CardContent className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
              <AlertCircle className="size-10 text-destructive" />
              <p className="text-lg font-semibold">洞察生成失败</p>
              <p className="max-w-md text-sm text-muted-foreground">{error}</p>
              {params && (
                <Button onClick={() => handleGenerate(params)} className="mt-2">
                  重试
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {status === "done" && params && result && (
          <ResultsView result={result} params={params} />
        )}
      </section>
    </div>
  );
}
