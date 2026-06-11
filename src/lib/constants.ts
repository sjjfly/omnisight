import type { PlatformId, TimeRangeId, Sentiment } from "@/types";

export interface PlatformMeta {
  id: PlatformId;
  name: string;
  short: string;
  color: string;
  textColor: string;
}

export const PLATFORMS: PlatformMeta[] = [
  {
    id: "xiaohongshu",
    name: "小红书",
    short: "小",
    color: "#FF2442",
    textColor: "#ffffff",
  },
  {
    id: "douyin",
    name: "抖音",
    short: "抖",
    color: "#0F0F14",
    textColor: "#25F4EE",
  },
  {
    id: "bilibili",
    name: "B站",
    short: "B",
    color: "#00A1D6",
    textColor: "#ffffff",
  },
  {
    id: "weixin",
    name: "微信",
    short: "信",
    color: "#07C160",
    textColor: "#ffffff",
  },
  {
    id: "weibo",
    name: "微博",
    short: "博",
    color: "#E6162D",
    textColor: "#ffffff",
  },
  {
    id: "zhihu",
    name: "知乎",
    short: "知",
    color: "#0084FF",
    textColor: "#ffffff",
  },
];

export const PLATFORM_MAP: Record<PlatformId, PlatformMeta> = PLATFORMS.reduce(
  (acc, p) => {
    acc[p.id] = p;
    return acc;
  },
  {} as Record<PlatformId, PlatformMeta>
);

export interface TimeRangeMeta {
  id: TimeRangeId;
  name: string;
  days: number;
}

export const TIME_RANGES: TimeRangeMeta[] = [
  { id: "24h", name: "24小时内", days: 1 },
  { id: "3d", name: "近3天", days: 3 },
  { id: "7d", name: "近7天", days: 7 },
];

export const SENTIMENT_META: Record<
  Sentiment,
  { label: string; color: string }
> = {
  positive: { label: "正向", color: "#22c55e" },
  neutral: { label: "中立", color: "#94a3b8" },
  negative: { label: "负向", color: "#ef4444" },
};

export const LOADING_STEPS: string[] = [
  "正在建立多平台抓取连接…",
  "正在解析平台反爬策略…",
  "正在拉取实时内容流…",
  "正在进行情绪与语义标注…",
  "正在请求 AI 洞察分析…",
  "正在生成商业洞察结论…",
];
