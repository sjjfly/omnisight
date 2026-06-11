import {
  siXiaohongshu,
  siTiktok,
  siBilibili,
  siWechat,
  siSinaweibo,
  siZhihu,
  type SimpleIcon,
} from "simple-icons";

import { cn } from "@/lib/utils";
import { PLATFORM_MAP } from "@/lib/constants";
import type { PlatformId } from "@/types";

const PLATFORM_ICON: Record<PlatformId, SimpleIcon> = {
  xiaohongshu: siXiaohongshu,
  douyin: siTiktok,
  bilibili: siBilibili,
  weixin: siWechat,
  weibo: siSinaweibo,
  zhihu: siZhihu,
};

const SIZES = {
  xs: "size-5 rounded-md p-1",
  sm: "size-6 rounded-lg p-1.5",
  md: "size-7 rounded-lg p-1.5",
  lg: "size-9 rounded-xl p-2",
} as const;

export function PlatformIcon({
  platform,
  size = "md",
  className,
  muted = false,
}: {
  platform: PlatformId;
  size?: keyof typeof SIZES;
  className?: string;
  muted?: boolean;
}) {
  const meta = PLATFORM_MAP[platform];
  const icon = PLATFORM_ICON[platform];
  if (!meta || !icon) return null;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center shadow-sm ring-1 ring-black/5 transition-all dark:ring-white/10",
        SIZES[size],
        muted && "opacity-50 grayscale",
        className
      )}
      style={{ backgroundColor: meta.color }}
      title={meta.name}
      aria-label={meta.name}
    >
      <svg
        role="img"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        className="size-full"
        fill="#ffffff"
      >
        <path d={icon.path} />
      </svg>
    </span>
  );
}
