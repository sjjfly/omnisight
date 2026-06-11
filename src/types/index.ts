export type PlatformId =
  | "xiaohongshu"
  | "douyin"
  | "bilibili"
  | "weixin"
  | "weibo"
  | "zhihu";

export type TimeRangeId = "24h" | "3d" | "7d";

export type Sentiment = "positive" | "neutral" | "negative";

export interface SearchParams {
  keywords: string[];
  platforms: PlatformId[];
  timeRange: TimeRangeId;
}

export interface FeedItem {
  id: string;
  platform: PlatformId;
  authorName: string;
  authorAvatar: string;
  publishedAt: string;
  summary: string;
  sentiment: Sentiment;
  likes: number;
  comments: number;
  shares: number;
  url?: string;
}

export interface TrendPoint {
  date: string;
  values: Partial<Record<PlatformId, number>>;
}

export interface SentimentDistribution {
  positive: number;
  neutral: number;
  negative: number;
}

export interface PlatformStat {
  platform: PlatformId;
  total: number;
  engagement: number;
}

export interface InsightResult {
  keywords: string[];
  platforms: PlatformId[];
  timeRange: TimeRangeId;
  generatedAt: string;
  aiSummary: string;
  aiHighlights: string[];
  aiSource?: "llm" | "template";
  totalCount: number;
  totalEngagement: number;
  sentiment: SentimentDistribution;
  trend: TrendPoint[];
  platformStats: PlatformStat[];
  feeds: FeedItem[];
}
