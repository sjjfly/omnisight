import type {
  FeedItem,
  InsightResult,
  PlatformId,
  PlatformStat,
  SearchParams,
  Sentiment,
  SentimentDistribution,
  TimeRangeId,
  TrendPoint,
} from "@/types";
import { PLATFORM_MAP, TIME_RANGES } from "@/lib/constants";

/* -------------------------------------------------------------------------- */
/*                          确定性随机数（按种子可复现）                          */
/* -------------------------------------------------------------------------- */

function hashString(str: string): number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rng = () => number;

const randInt = (rng: Rng, min: number, max: number) =>
  Math.floor(rng() * (max - min + 1)) + min;

const pick = <T>(rng: Rng, arr: T[]): T => arr[Math.floor(rng() * arr.length)];

/* -------------------------------------------------------------------------- */
/*                                内容模板池                                    */
/* -------------------------------------------------------------------------- */

interface KeywordProfile {
  aspects: string[];
  sentiment: SentimentDistribution;
}

const KEYWORD_PROFILES: Record<string, KeywordProfile> = {
  咖啡: {
    aspects: ["性价比", "口味层次", "包装颜值", "续命效果", "豆子产地", "门店氛围"],
    sentiment: { positive: 68, neutral: 22, negative: 10 },
  },
  防晒: {
    aspects: ["防晒力", "肤感", "成分安全", "泛白程度", "油腻感", "便携回购"],
    sentiment: { positive: 61, neutral: 23, negative: 16 },
  },
};

const DEFAULT_ASPECTS = [
  "性价比",
  "使用体验",
  "包装设计",
  "品质做工",
  "价格区间",
  "口碑反馈",
  "颜值",
  "实用性",
];

const POSITIVE_TEMPLATES = [
  "{kw}真的绝了，{aspect}完全超出预期，已经无脑回购第三次！",
  "用了一周{kw}，{aspect}这块儿没得说，强烈安利给姐妹们～",
  "这个{kw}的{aspect}太能打了，性价比直接拉满 ⭐⭐⭐⭐⭐",
  "终于找到本命{kw}！{aspect}和价格都很能打，闭眼入不亏。",
  "{kw}用下来最惊喜的就是{aspect}，氛围感和实用性兼顾。",
];

const NEUTRAL_TEMPLATES = [
  "{kw}整体中规中矩，{aspect}一般般，适合入门尝鲜。",
  "客观说{kw}的{aspect}还行，没有惊艳但也不至于踩雷。",
  "对比了几款{kw}，{aspect}差别其实不大，看个人喜好。",
  "{kw}的{aspect}符合预期，谈不上好坏，按需购买就行。",
];

const NEGATIVE_TEMPLATES = [
  "踩雷预警 ⚠️ {kw}的{aspect}真的一言难尽，不会再买第二次。",
  "{kw}有点智商税，{aspect}和宣传差距挺大的，谨慎入手。",
  "失望……{kw}的{aspect}远不如评论区吹的那么神，劝退。",
  "{kw}价格虚高，{aspect}对不起这个定价，性价比一般。",
];

const PLATFORM_PREFIX: Record<PlatformId, (kw: string) => string> = {
  xiaohongshu: () => "",
  douyin: () => "🎬 ",
  bilibili: () => "【UP实测】",
  weixin: () => "[深度测评] ",
  weibo: (kw) => `#${kw}# `,
  zhihu: (kw) => `如何评价${kw}？真实体验：`,
};

const AUTHOR_POOL: Record<PlatformId, string[]> = {
  xiaohongshu: ["甜辣少女酱", "种草不踩雷", "Lemon的日常", "小满测评", "阿元生活志"],
  douyin: ["大King探店", "玩物研究所", "莉莉Vlog", "数码阿杰", "好物挖掘机"],
  bilibili: ["科技小辛", "实验室老张", "评测君Tester", "UP主大白", "深夜测评室"],
  weixin: ["消费观察", "品质生活家", "深氪研究院", "新消费日报", "选品笔记"],
  weibo: ["数码博主圈", "吃货研究所", "都市潮流志", "话题观察员", "种草君"],
  zhihu: ["产品经理老王", "成分党Anna", "理性消费者", "行业分析师", "知乎用户"],
};

// 各平台日均内容量基线 [min, max]
const PLATFORM_DAILY_VOLUME: Record<PlatformId, [number, number]> = {
  douyin: [820, 1600],
  xiaohongshu: [620, 1240],
  weibo: [420, 960],
  bilibili: [220, 540],
  zhihu: [160, 420],
  weixin: [110, 320],
};

// 各平台单条互动量级别（点赞基准）
const PLATFORM_ENGAGEMENT: Record<PlatformId, [number, number]> = {
  douyin: [1200, 86000],
  xiaohongshu: [200, 9800],
  bilibili: [120, 6200],
  weibo: [60, 4200],
  zhihu: [45, 2600],
  weixin: [30, 1500],
};

/* -------------------------------------------------------------------------- */
/*                                 生成逻辑                                     */
/* -------------------------------------------------------------------------- */

function getProfile(keyword: string): KeywordProfile {
  return (
    KEYWORD_PROFILES[keyword] ?? {
      aspects: DEFAULT_ASPECTS,
      sentiment: { positive: 0, neutral: 0, negative: 0 },
    }
  );
}

function buildSentiment(
  rng: Rng,
  keywords: string[]
): SentimentDistribution {
  const curated = keywords
    .map((k) => KEYWORD_PROFILES[k]?.sentiment)
    .filter(Boolean) as SentimentDistribution[];

  if (curated.length) {
    const avg = curated.reduce(
      (acc, s) => ({
        positive: acc.positive + s.positive,
        neutral: acc.neutral + s.neutral,
        negative: acc.negative + s.negative,
      }),
      { positive: 0, neutral: 0, negative: 0 }
    );
    return {
      positive: Math.round(avg.positive / curated.length),
      neutral: Math.round(avg.neutral / curated.length),
      negative: Math.round(avg.negative / curated.length),
    };
  }

  const positive = randInt(rng, 48, 72);
  const negative = randInt(rng, 8, Math.min(28, 100 - positive - 5));
  const neutral = 100 - positive - negative;
  return { positive, neutral, negative };
}

function pickSentiment(rng: Rng, dist: SentimentDistribution): Sentiment {
  const r = rng() * 100;
  if (r < dist.positive) return "positive";
  if (r < dist.positive + dist.neutral) return "neutral";
  return "negative";
}

function templateBySentiment(sentiment: Sentiment): string[] {
  if (sentiment === "positive") return POSITIVE_TEMPLATES;
  if (sentiment === "neutral") return NEUTRAL_TEMPLATES;
  return NEGATIVE_TEMPLATES;
}

function buildTrend(
  rng: Rng,
  platforms: PlatformId[],
  timeRange: TimeRangeId
): TrendPoint[] {
  const meta = TIME_RANGES.find((t) => t.id === timeRange)!;
  const now = new Date();

  if (timeRange === "24h") {
    // 每 2 小时一个采样点，带昼夜波动
    const points: TrendPoint[] = [];
    for (let h = 0; h < 24; h += 2) {
      const hour = (now.getHours() - (22 - h) + 24) % 24;
      const diurnal = 0.5 + 0.5 * Math.sin(((hour - 6) / 24) * Math.PI * 2);
      const values: Partial<Record<PlatformId, number>> = {};
      for (const p of platforms) {
        const [min, max] = PLATFORM_DAILY_VOLUME[p];
        const daily = randInt(rng, min, max);
        values[p] = Math.round(
          (daily / 12) * (0.6 + diurnal) * (0.85 + rng() * 0.3)
        );
      }
      points.push({
        date: `${String(hour).padStart(2, "0")}:00`,
        values,
      });
    }
    return points;
  }

  const days = meta.days;
  const points: TrendPoint[] = [];
  // 每个平台一个轻微趋势斜率
  const slope: Partial<Record<PlatformId, number>> = {};
  for (const p of platforms) slope[p] = 0.9 + rng() * 0.25;

  for (let d = days - 1; d >= 0; d--) {
    const date = new Date(now);
    date.setDate(now.getDate() - d);
    const label = `${date.getMonth() + 1}/${date.getDate()}`;
    const progress = (days - 1 - d) / Math.max(1, days - 1);
    const values: Partial<Record<PlatformId, number>> = {};
    for (const p of platforms) {
      const [min, max] = PLATFORM_DAILY_VOLUME[p];
      const base = randInt(rng, min, max);
      const factor = 1 + (slope[p]! - 1) * progress;
      values[p] = Math.round(base * factor * (0.9 + rng() * 0.2));
    }
    points.push({ date: label, values });
  }
  return points;
}

function buildPlatformStats(
  rng: Rng,
  platforms: PlatformId[],
  trend: TrendPoint[]
): PlatformStat[] {
  return platforms.map((p) => {
    const total = trend.reduce((sum, pt) => sum + (pt.values[p] ?? 0), 0);
    const [emin, emax] = PLATFORM_ENGAGEMENT[p];
    const avgEng = (emin + emax) / 2;
    const engagement = Math.round(total * avgEng * (0.04 + rng() * 0.03));
    return { platform: p, total, engagement };
  });
}

function buildFeeds(
  rng: Rng,
  keywords: string[],
  platforms: PlatformId[],
  timeRange: TimeRangeId,
  dist: SentimentDistribution
): FeedItem[] {
  const meta = TIME_RANGES.find((t) => t.id === timeRange)!;
  const rangeMs = meta.days * 24 * 60 * 60 * 1000;
  const now = Date.now();
  const count = randInt(rng, 14, 22);
  const feeds: FeedItem[] = [];

  for (let i = 0; i < count; i++) {
    const platform = pick(rng, platforms);
    const keyword = pick(rng, keywords);
    const profile = getProfile(keyword);
    const aspect = pick(rng, profile.aspects);
    const sentiment = pickSentiment(rng, dist);
    const template = pick(rng, templateBySentiment(sentiment));
    const summary =
      PLATFORM_PREFIX[platform](keyword) +
      template.replace(/\{kw\}/g, keyword).replace(/\{aspect\}/g, aspect);

    const [emin, emax] = PLATFORM_ENGAGEMENT[platform];
    const likes = randInt(rng, emin, emax);
    const comments = Math.round(likes * (0.04 + rng() * 0.12));
    const shares = Math.round(likes * (0.02 + rng() * 0.08));
    const publishedAt = new Date(
      now - Math.floor(rng() * rangeMs)
    ).toISOString();
    const avatarId = randInt(rng, 1, 70);

    feeds.push({
      id: `${platform}-${i}-${randInt(rng, 1000, 9999)}`,
      platform,
      authorName: pick(rng, AUTHOR_POOL[platform]),
      authorAvatar: `https://i.pravatar.cc/80?img=${avatarId}`,
      publishedAt,
      summary,
      sentiment,
      likes,
      comments,
      shares,
      url: "#",
    });
  }

  return feeds.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

/* -------------------------------------------------------------------------- */
/*                            本地模板版 AI 洞察                                 */
/* -------------------------------------------------------------------------- */

export function buildTemplatedInsight(
  data: Omit<InsightResult, "aiSummary" | "aiHighlights">
): { aiSummary: string; aiHighlights: string[] } {
  const { keywords, sentiment, platformStats, trend } = data;
  const kw = keywords.join("、");

  const byVolume = [...platformStats].sort((a, b) => b.total - a.total);
  const byEngagement = [...platformStats].sort(
    (a, b) => b.engagement - a.engagement
  );
  const topVolume = byVolume[0];
  const topEng = byEngagement[0];
  const topVolumeName = PLATFORM_MAP[topVolume.platform].name;
  const topEngName = PLATFORM_MAP[topEng.platform].name;

  const sentimentLabel =
    sentiment.positive >= 60
      ? "整体偏正向"
      : sentiment.positive >= 45
      ? "正向为主、存在分歧"
      : "情绪分化明显";

  // 趋势方向
  const firstSum = Object.values(trend[0]?.values ?? {}).reduce(
    (a, b) => a + (b ?? 0),
    0
  );
  const lastSum = Object.values(trend[trend.length - 1]?.values ?? {}).reduce(
    (a, b) => a + (b ?? 0),
    0
  );
  const trendDir =
    lastSum > firstSum * 1.1
      ? "声量持续上行"
      : lastSum < firstSum * 0.9
      ? "声量有所回落"
      : "声量保持平稳";

  const aiSummary =
    `关于「${kw}」的全网讨论${sentimentLabel}（正向 ${sentiment.positive}%、` +
    `中立 ${sentiment.neutral}%、负向 ${sentiment.negative}%）。` +
    `其中${topVolumeName}内容声量最高，${topEngName}平台互动表现最突出，${trendDir}。` +
    `建议优先在${topEngName}加大优质内容投放，并针对负向反馈中的高频痛点做产品与口碑优化。`;

  const aiHighlights = [
    `正向情绪占比 ${sentiment.positive}%，${sentimentLabel}`,
    `${topVolumeName} 声量第一（${topVolume.total.toLocaleString()} 条）`,
    `${topEngName} 互动量最高（约 ${topEng.engagement.toLocaleString()} 次互动）`,
    `近期${trendDir}，建议把握节奏加投`,
  ];

  return { aiSummary, aiHighlights };
}

/* -------------------------------------------------------------------------- */
/*                              对外主入口                                       */
/* -------------------------------------------------------------------------- */

/**
 * 生成不含 AI 文案的聚合数据（采集层模拟）。
 * AI 文案由 ai 服务在此基础上叠加（或降级使用 buildTemplatedInsight）。
 */
export function generateCollectedData(
  params: SearchParams
): Omit<InsightResult, "aiSummary" | "aiHighlights"> {
  const seed = hashString(
    [...params.keywords].sort().join(",") +
      "|" +
      [...params.platforms].sort().join(",") +
      "|" +
      params.timeRange
  );
  const rng = mulberry32(seed);

  const sentiment = buildSentiment(rng, params.keywords);
  const trend = buildTrend(rng, params.platforms, params.timeRange);
  const platformStats = buildPlatformStats(rng, params.platforms, trend);
  const feeds = buildFeeds(
    rng,
    params.keywords,
    params.platforms,
    params.timeRange,
    sentiment
  );

  const totalCount = platformStats.reduce((s, p) => s + p.total, 0);
  const totalEngagement = platformStats.reduce((s, p) => s + p.engagement, 0);

  return {
    keywords: params.keywords,
    platforms: params.platforms,
    timeRange: params.timeRange,
    generatedAt: new Date().toISOString(),
    totalCount,
    totalEngagement,
    sentiment,
    trend,
    platformStats,
    feeds,
  };
}

/** 一站式生成完整 InsightResult（含本地模板 AI 文案），用于无 LLM 时的快速演示。 */
export function generateMockInsight(params: SearchParams): InsightResult {
  const data = generateCollectedData(params);
  const ai = buildTemplatedInsight(data);
  return { ...data, ...ai };
}
