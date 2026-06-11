import { Radar, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="glass sticky top-0 z-40 w-full border-b border-border/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 animate-ping rounded-lg bg-primary/30 [animation-duration:3s]" />
            <div className="relative flex size-9 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/30">
              <Radar className="size-5 text-primary" />
            </div>
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight">
              OmniSight
            </span>
            <span className="text-[11px] text-muted-foreground">
              全网内容采集 · AI 洞察
            </span>
          </div>
          <Badge
            variant="outline"
            className="ml-2 hidden border-primary/40 text-primary sm:inline-flex"
          >
            MVP
          </Badge>
        </div>

        <nav className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="hidden items-center gap-1.5 md:inline-flex">
            <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
            采集层在线
          </span>
          <a
            href="#"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <BookOpen className="size-4" />
            <span className="hidden sm:inline">文档</span>
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
