import { NextResponse } from "next/server";

import type { InsightResult, PlatformId, SearchParams, TimeRangeId } from "@/types";
import { PLATFORMS, TIME_RANGES } from "@/lib/constants";
import { getCollector } from "@/services/collector";
import { generateAiInsight } from "@/services/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VALID_PLATFORMS = new Set<PlatformId>(PLATFORMS.map((p) => p.id));
const VALID_RANGES = new Set<TimeRangeId>(
  TIME_RANGES.map((t) => t.id)
);

function parseParams(body: unknown):
  | { ok: true; params: SearchParams }
  | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "请求体格式不正确" };
  }
  const b = body as Record<string, unknown>;

  const keywords = Array.isArray(b.keywords)
    ? b.keywords.filter((k): k is string => typeof k === "string" && !!k.trim())
    : [];
  if (!keywords.length) {
    return { ok: false, error: "请至少提供一个关键词" };
  }

  const platforms = Array.isArray(b.platforms)
    ? (b.platforms.filter(
        (p): p is PlatformId =>
          typeof p === "string" && VALID_PLATFORMS.has(p as PlatformId)
      ) as PlatformId[])
    : [];
  if (!platforms.length) {
    return { ok: false, error: "请至少选择一个采集平台" };
  }

  const timeRange =
    typeof b.timeRange === "string" && VALID_RANGES.has(b.timeRange as TimeRangeId)
      ? (b.timeRange as TimeRangeId)
      : "7d";

  return {
    ok: true,
    params: { keywords: keywords.slice(0, 8), platforms, timeRange },
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "无效的 JSON 请求体" }, { status: 400 });
  }

  const parsed = parseParams(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const collector = getCollector();
    const data = await collector.fetchData(parsed.params);
    const ai = await generateAiInsight(data);

    const result: InsightResult = {
      ...data,
      aiSummary: ai.aiSummary,
      aiHighlights: ai.aiHighlights,
      aiSource: ai.source,
    };

    return NextResponse.json(result, {
      headers: { "x-collector": collector.name, "x-ai-source": ai.source },
    });
  } catch (err) {
    console.error("[/api/insights] 生成洞察失败：", err);
    return NextResponse.json(
      { error: "生成洞察失败，请稍后重试" },
      { status: 500 }
    );
  }
}
