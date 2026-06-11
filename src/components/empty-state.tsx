import { ScanSearch, TrendingUp, PieChart, Sparkles } from "lucide-react";

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI 商业洞察",
    desc: "大模型自动总结跨平台舆情，输出可执行结论。",
  },
  {
    icon: TrendingUp,
    title: "声量趋势",
    desc: "实时追踪各平台内容发布量随时间的变化。",
  },
  {
    icon: PieChart,
    title: "情绪分布",
    desc: "正向 / 中立 / 负向情感占比一目了然。",
  },
];

export function EmptyState() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-8 text-center animate-in fade-in duration-700">
      <div className="relative">
        <div className="absolute inset-0 animate-ping rounded-2xl bg-primary/20 [animation-duration:3s]" />
        <div className="relative flex size-20 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/30">
          <ScanSearch className="size-10 text-primary" />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold tracking-tight">
          开始你的第一次全网洞察
        </h2>
        <p className="max-w-md text-balance text-muted-foreground">
          在上方配置关键词与目标平台，点击「生成洞察」，
          OmniSight 将聚合多平台内容并由 AI 生成商业分析报告。
        </p>
      </div>
      <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="flex flex-col items-center gap-2 rounded-xl border border-border/60 bg-card/40 p-4 text-center transition-colors hover:border-primary/30"
          >
            <f.icon className="size-6 text-primary" />
            <span className="text-sm font-semibold">{f.title}</span>
            <span className="text-xs text-muted-foreground">{f.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
