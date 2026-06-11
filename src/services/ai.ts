import type { CollectedData } from "@/services/collector";
import { buildTemplatedInsight } from "@/services/mockData";
import { PLATFORM_MAP, TIME_RANGES } from "@/lib/constants";

export interface AiInsight {
  aiSummary: string;
  aiHighlights: string[];
  /** 文案来源：llm（真实大模型）/ template（本地模板降级） */
  source: "llm" | "template";
}

/* ------------------------------ Prompt 构造 ------------------------------ */

function buildPrompt(data: CollectedData): string {
  const kw = data.keywords.join("、");
  const range = TIME_RANGES.find((t) => t.id === data.timeRange)?.name ?? "";
  const platformLines = data.platformStats
    .map(
      (p) =>
        `- ${PLATFORM_MAP[p.platform].name}：内容量 ${p.total}，互动量 ${p.engagement}`
    )
    .join("\n");

  return [
    `你是一名资深的消费品牌市场分析师。请基于以下全网多平台采集数据，输出简洁、专业、可执行的中文商业洞察。`,
    ``,
    `关键词：${kw}`,
    `时间范围：${range}`,
    `情绪分布：正向 ${data.sentiment.positive}%、中立 ${data.sentiment.neutral}%、负向 ${data.sentiment.negative}%`,
    `各平台表现：`,
    platformLines,
    ``,
    `请严格返回如下 JSON（不要包含多余文字、不要使用 markdown 代码块）：`,
    `{"summary": "一段 80-140 字的核心洞察总结", "highlights": ["要点1", "要点2", "要点3", "要点4"]}`,
  ].join("\n");
}

interface ParsedLlm {
  summary?: string;
  highlights?: string[];
}

function safeParse(content: string): ParsedLlm | null {
  try {
    const cleaned = content
      .trim()
      .replace(/^```(?:json)?/i, "")
      .replace(/```$/, "")
      .trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1) return null;
    return JSON.parse(cleaned.slice(start, end + 1)) as ParsedLlm;
  } catch {
    return null;
  }
}

/* ------------------------------ LLM 调用 ------------------------------ */

const TIMEOUT_MS = 20000;

async function callOpenAiCompatible(prompt: string): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (
    process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1"
  ).replace(/\/$/, "");
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.6,
        messages: [
          {
            role: "system",
            content: "你是专业的消费市场分析师，只输出 JSON。",
          },
          { role: "user", content: prompt },
        ],
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.choices?.[0]?.message?.content ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function callAnthropic(prompt: string): Promise<string | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (
    process.env.ANTHROPIC_BASE_URL ?? "https://api.anthropic.com"
  ).replace(/\/$/, "");
  const model = process.env.ANTHROPIC_MODEL ?? "claude-3-5-sonnet-latest";

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${baseUrl}/v1/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        temperature: 0.6,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.content?.[0]?.text ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/* ------------------------------ 对外入口 ------------------------------ */

/**
 * 生成 AI 洞察：优先调用真实 LLM（按环境变量自动选择 provider），
 * 未配置或调用失败时降级为本地模板，保证 MVP 始终可用。
 */
export async function generateAiInsight(
  data: CollectedData
): Promise<AiInsight> {
  const prompt = buildPrompt(data);

  // 按可用性选择 provider
  const raw =
    (await callAnthropic(prompt)) ?? (await callOpenAiCompatible(prompt));

  if (raw) {
    const parsed = safeParse(raw);
    if (parsed?.summary) {
      return {
        aiSummary: parsed.summary,
        aiHighlights:
          Array.isArray(parsed.highlights) && parsed.highlights.length
            ? parsed.highlights.slice(0, 6)
            : buildTemplatedInsight(data).aiHighlights,
        source: "llm",
      };
    }
  }

  const fallback = buildTemplatedInsight(data);
  return { ...fallback, source: "template" };
}
