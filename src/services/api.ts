import type { InsightResult, SearchParams } from "@/types";

/** 前端调用 /api/insights 获取洞察结果。 */
export async function fetchInsights(
  params: SearchParams,
  signal?: AbortSignal
): Promise<InsightResult> {
  const res = await fetch("/api/insights", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
    signal,
  });

  if (!res.ok) {
    let message = "生成洞察失败，请稍后重试";
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }

  return (await res.json()) as InsightResult;
}
