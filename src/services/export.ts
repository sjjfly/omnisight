import ExcelJS from "exceljs";

import type { InsightResult, PlatformId } from "@/types";
import { PLATFORM_MAP, SENTIMENT_META, TIME_RANGES } from "@/lib/constants";

const BRAND = "5B5BD6"; // 主题紫（去掉 # 的 ARGB-RGB）
const BRAND_LIGHT = "EEEDFB";
const HEADER_TEXT = "FFFFFF";

function fmtDateTime(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(
    d.getHours()
  )}:${p(d.getMinutes())}`;
}

function styleHeaderRow(row: ExcelJS.Row) {
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: HEADER_TEXT }, size: 11 };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: BRAND },
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
    cell.border = {
      bottom: { style: "thin", color: { argb: "D0D0D8" } },
    };
  });
  row.height = 22;
}

function addBorders(ws: ExcelJS.Worksheet, fromRow: number, toRow: number) {
  for (let r = fromRow; r <= toRow; r++) {
    ws.getRow(r).eachCell((cell) => {
      cell.border = {
        top: { style: "thin", color: { argb: "EAEAF0" } },
        bottom: { style: "thin", color: { argb: "EAEAF0" } },
        left: { style: "thin", color: { argb: "EAEAF0" } },
        right: { style: "thin", color: { argb: "EAEAF0" } },
      };
    });
  }
}

/* ----------------------------- Sheet 1: 概览 ----------------------------- */

function buildOverviewSheet(wb: ExcelJS.Workbook, result: InsightResult) {
  const ws = wb.addWorksheet("洞察概览", {
    views: [{ showGridLines: false }],
  });
  ws.columns = [{ width: 18 }, { width: 88 }];

  // 标题
  ws.mergeCells("A1:B1");
  const title = ws.getCell("A1");
  title.value = "OmniSight 全网内容采集与 AI 洞察报告";
  title.font = { bold: true, size: 16, color: { argb: BRAND } };
  title.alignment = { vertical: "middle" };
  ws.getRow(1).height = 30;

  const rangeName =
    TIME_RANGES.find((t) => t.id === result.timeRange)?.name ?? result.timeRange;
  const platformNames = result.platforms
    .map((p) => PLATFORM_MAP[p].name)
    .join("、");

  const meta: [string, string][] = [
    ["关键词", result.keywords.join("、")],
    ["采集平台", platformNames],
    ["时间范围", rangeName],
    ["生成时间", fmtDateTime(result.generatedAt)],
    [
      "洞察来源",
      result.aiSource === "llm" ? "LLM 实时分析" : "本地模板洞察",
    ],
  ];

  let row = 3;
  for (const [k, v] of meta) {
    const c1 = ws.getCell(`A${row}`);
    const c2 = ws.getCell(`B${row}`);
    c1.value = k;
    c1.font = { bold: true, color: { argb: "555560" } };
    c1.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: BRAND_LIGHT },
    };
    c1.alignment = { vertical: "middle" };
    c2.value = v;
    c2.alignment = { vertical: "middle", wrapText: true };
    ws.getRow(row).height = 20;
    row++;
  }

  // AI 总结
  row++;
  ws.mergeCells(`A${row}:B${row}`);
  const sumTitle = ws.getCell(`A${row}`);
  sumTitle.value = "AI 商业洞察总结";
  sumTitle.font = { bold: true, size: 12, color: { argb: BRAND } };
  row++;
  ws.mergeCells(`A${row}:B${row}`);
  const sumCell = ws.getCell(`A${row}`);
  sumCell.value = result.aiSummary;
  sumCell.alignment = { wrapText: true, vertical: "top" };
  ws.getRow(row).height = 70;
  sumCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FAFAFE" },
  };
  row += 2;

  // 关键要点
  ws.mergeCells(`A${row}:B${row}`);
  const hlTitle = ws.getCell(`A${row}`);
  hlTitle.value = "关键要点";
  hlTitle.font = { bold: true, size: 12, color: { argb: BRAND } };
  row++;
  for (const h of result.aiHighlights) {
    ws.mergeCells(`A${row}:B${row}`);
    const c = ws.getCell(`A${row}`);
    c.value = `· ${h}`;
    c.alignment = { wrapText: true, vertical: "middle" };
    ws.getRow(row).height = 18;
    row++;
  }

  // 核心指标
  row++;
  ws.mergeCells(`A${row}:B${row}`);
  const mTitle = ws.getCell(`A${row}`);
  mTitle.value = "核心指标";
  mTitle.font = { bold: true, size: 12, color: { argb: BRAND } };
  row++;
  const metrics: [string, string | number][] = [
    ["全网内容总量", result.totalCount],
    ["总互动量", result.totalEngagement],
    ["正向情绪", `${result.sentiment.positive}%`],
    ["中立情绪", `${result.sentiment.neutral}%`],
    ["负向情绪", `${result.sentiment.negative}%`],
    ["采样内容数", result.feeds.length],
  ];
  for (const [k, v] of metrics) {
    const c1 = ws.getCell(`A${row}`);
    const c2 = ws.getCell(`B${row}`);
    c1.value = k;
    c1.font = { bold: true, color: { argb: "555560" } };
    c2.value = v;
    c2.alignment = { horizontal: "left" };
    ws.getRow(row).height = 18;
    row++;
  }
}

/* --------------------------- Sheet 2: 平台数据 --------------------------- */

function buildPlatformSheet(wb: ExcelJS.Workbook, result: InsightResult) {
  const ws = wb.addWorksheet("平台数据");
  ws.columns = [
    { header: "平台", key: "platform", width: 16 },
    { header: "内容量", key: "total", width: 16 },
    { header: "互动量", key: "engagement", width: 18 },
    { header: "内容量占比", key: "share", width: 14 },
  ];
  styleHeaderRow(ws.getRow(1));

  const totalCount = result.totalCount || 1;
  const sorted = [...result.platformStats].sort((a, b) => b.total - a.total);
  sorted.forEach((s) => {
    ws.addRow({
      platform: PLATFORM_MAP[s.platform].name,
      total: s.total,
      engagement: s.engagement,
      share: `${((s.total / totalCount) * 100).toFixed(1)}%`,
    });
  });

  ws.getColumn("total").numFmt = "#,##0";
  ws.getColumn("engagement").numFmt = "#,##0";
  addBorders(ws, 2, ws.rowCount);
}

/* --------------------------- Sheet 3: 声量趋势 --------------------------- */

function buildTrendSheet(wb: ExcelJS.Workbook, result: InsightResult) {
  const ws = wb.addWorksheet("声量趋势");
  const platforms = result.platforms;
  const columns: Partial<ExcelJS.Column>[] = [
    { header: "时间", key: "date", width: 14 },
    ...platforms.map((p) => ({
      header: PLATFORM_MAP[p].name,
      key: p,
      width: 12,
    })),
  ];
  ws.columns = columns;
  styleHeaderRow(ws.getRow(1));

  result.trend.forEach((pt) => {
    const row: Record<string, string | number> = { date: pt.date };
    platforms.forEach((p: PlatformId) => {
      row[p] = pt.values[p] ?? 0;
    });
    ws.addRow(row);
  });

  platforms.forEach((p) => {
    ws.getColumn(p).numFmt = "#,##0";
  });
  addBorders(ws, 2, ws.rowCount);
}

/* ------------------------- Sheet 4: 内容信息流 ------------------------- */

function buildFeedSheet(wb: ExcelJS.Workbook, result: InsightResult) {
  const ws = wb.addWorksheet("内容信息流");
  ws.columns = [
    { header: "平台", key: "platform", width: 12 },
    { header: "发布者", key: "author", width: 16 },
    { header: "发布时间", key: "time", width: 20 },
    { header: "情绪", key: "sentiment", width: 8 },
    { header: "内容摘要", key: "summary", width: 60 },
    { header: "点赞", key: "likes", width: 10 },
    { header: "评论", key: "comments", width: 10 },
    { header: "转发", key: "shares", width: 10 },
  ];
  styleHeaderRow(ws.getRow(1));

  result.feeds.forEach((f) => {
    ws.addRow({
      platform: PLATFORM_MAP[f.platform].name,
      author: f.authorName,
      time: fmtDateTime(f.publishedAt),
      sentiment: SENTIMENT_META[f.sentiment].label,
      summary: f.summary,
      likes: f.likes,
      comments: f.comments,
      shares: f.shares,
    });
  });

  ws.getColumn("summary").alignment = { wrapText: true, vertical: "top" };
  ["likes", "comments", "shares"].forEach((k) => {
    ws.getColumn(k).numFmt = "#,##0";
  });
  addBorders(ws, 2, ws.rowCount);
}

/* ------------------------------- 对外入口 ------------------------------- */

export async function exportInsightToExcel(
  result: InsightResult
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "OmniSight";
  wb.created = new Date();

  buildOverviewSheet(wb, result);
  buildPlatformSheet(wb, result);
  buildTrendSheet(wb, result);
  buildFeedSheet(wb, result);

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const kw = result.keywords.join("_").replace(/[\\/:*?"<>|]/g, "");
  const stamp = fmtDateTime(result.generatedAt).replace(/[: ]/g, "-");
  const filename = `OmniSight_${kw}_${stamp}.xlsx`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
