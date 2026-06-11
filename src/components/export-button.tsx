"use client";

import * as React from "react";
import { Download, Loader2, Check } from "lucide-react";
import { toast } from "sonner";

import type { InsightResult } from "@/types";
import { exportInsightToExcel } from "@/services/export";
import { Button } from "@/components/ui/button";

export function ExportButton({ result }: { result: InsightResult }) {
  const [state, setState] = React.useState<"idle" | "exporting" | "done">(
    "idle"
  );

  const handleExport = async () => {
    if (state === "exporting") return;
    setState("exporting");
    try {
      await exportInsightToExcel(result);
      setState("done");
      toast.success("Excel 报告已生成", {
        description: `已下载「${result.keywords.join("、")}」洞察报告（含 4 个数据表）`,
      });
      setTimeout(() => setState("idle"), 2000);
    } catch (err) {
      console.error("导出 Excel 失败：", err);
      toast.error("导出失败", { description: "生成 Excel 时出错，请重试" });
      setState("idle");
    }
  };

  return (
    <Button
      onClick={handleExport}
      disabled={state === "exporting"}
      className="w-full gap-2 sm:w-auto"
    >
      {state === "exporting" ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          正在生成报告…
        </>
      ) : state === "done" ? (
        <>
          <Check className="size-4" />
          已下载
        </>
      ) : (
        <>
          <Download className="size-4" />
          下载完整 Excel 报告
        </>
      )}
    </Button>
  );
}
