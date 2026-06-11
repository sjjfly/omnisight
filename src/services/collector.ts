import type { InsightResult, SearchParams } from "@/types";
import { generateCollectedData } from "@/services/mockData";

/**
 * 采集层返回的聚合数据（不含 AI 文案）。
 * 真实采集服务（Python / Go）应返回与此一致的结构，便于无缝替换 Mock。
 */
export type CollectedData = Omit<InsightResult, "aiSummary" | "aiHighlights">;

/**
 * 采集层数据源接口。
 * - mock：本地确定性模拟数据（默认，用于界面验证）
 * - http：对接真实 RESTful 采集服务（设置 COLLECTOR_API_URL 后启用）
 */
export interface CollectorProvider {
  readonly name: string;
  fetchData(params: SearchParams): Promise<CollectedData>;
}

/* ------------------------------- Mock 实现 -------------------------------- */

class MockCollector implements CollectorProvider {
  readonly name = "mock";
  async fetchData(params: SearchParams): Promise<CollectedData> {
    // 模拟真实网络/抓取耗时，配合前端加载动画
    const delay = 600 + Math.floor(Math.random() * 600);
    await new Promise((r) => setTimeout(r, delay));
    return generateCollectedData(params);
  }
}

/* ------------------------------- HTTP 实现 -------------------------------- */

/**
 * 对接真实采集服务的占位实现。
 *
 * 约定：真实服务暴露 `POST {COLLECTOR_API_URL}/collect`，
 * 请求体为 SearchParams，响应体为 CollectedData（或可在此做字段映射）。
 */
class HttpCollector implements CollectorProvider {
  readonly name = "http";
  constructor(private readonly baseUrl: string, private readonly apiKey?: string) {}

  async fetchData(params: SearchParams): Promise<CollectedData> {
    const res = await fetch(`${this.baseUrl.replace(/\/$/, "")}/collect`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {}),
      },
      body: JSON.stringify(params),
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(
        `采集服务返回错误：${res.status} ${res.statusText}`
      );
    }
    // 如真实服务字段不同，可在此处做适配映射
    return (await res.json()) as CollectedData;
  }
}

/* ------------------------------- 工厂 -------------------------------- */

let cached: CollectorProvider | null = null;

export function getCollector(): CollectorProvider {
  if (cached) return cached;

  const baseUrl = process.env.COLLECTOR_API_URL;
  if (baseUrl) {
    cached = new HttpCollector(baseUrl, process.env.COLLECTOR_API_KEY);
  } else {
    cached = new MockCollector();
  }
  return cached;
}
