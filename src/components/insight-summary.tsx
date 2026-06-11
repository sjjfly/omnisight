import { Sparkles, Cpu, FileText, Lightbulb } from "lucide-react";

import type { InsightResult } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function InsightSummary({ result }: { result: InsightResult }) {
  return (
    <Card className="relative overflow-hidden border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
      <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-primary/10 blur-3xl" />
      <CardContent className="relative flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/30">
            <Sparkles className="size-4 text-primary" />
          </span>
          <span className="text-base font-bold">AI 商业洞察</span>
          <Badge variant="outline" className="ml-auto gap-1 text-xs">
            {result.aiSource === "llm" ? (
              <>
                <Cpu className="size-3" />
                LLM 实时分析
              </>
            ) : (
              <>
                <FileText className="size-3" />
                模板洞察
              </>
            )}
          </Badge>
        </div>

        <p className="text-[15px] leading-relaxed text-foreground/95">
          {result.aiSummary}
        </p>

        <div className="grid gap-2 sm:grid-cols-2">
          {result.aiHighlights.map((h, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-lg border border-border/50 bg-card/40 px-3 py-2 text-sm"
            >
              <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" />
              <span className="text-foreground/90">{h}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
