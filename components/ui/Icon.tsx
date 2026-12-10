"use client";

import { useCallback, useState } from "react";
import { cx } from "./cx";

export type IconProps = {
  src: string;
  alt: string;
  width: number;
  /** 不給就等於寬度 */
  height?: number;
  /** 圖片載不到時顯示的字;不給就用 alt */
  fallbackText?: string;
  className?: string;
};

type Status = "loading" | "ok" | "error";

/** 主題圖片;載不到時換成文字,不留破圖 */
export function Icon({ src, alt, width, height = width, fallbackText = alt, className }: IconProps) {
  const [status, setStatus] = useState<Status>("loading");
  // 頁面接手互動前圖片就已經載入失敗時收不到 onError,掛上去時補查一次
  const checkLoaded = useCallback((img: HTMLImageElement | null) => {
    if (img && img.complete && img.naturalWidth === 0) setStatus("error");
  }, []);

  if (status === "error") {
    return (
      <span
        className={cx("inline-flex items-center justify-center text-center type-caption text-primary", className)}
        style={{ minWidth: width, minHeight: height }}
      >
        {fallbackText}
      </span>
    );
  }
  return (
    // 靜態輸出不做圖片最佳化(next.config.ts images.unoptimized),直接用 img
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={checkLoaded}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      onLoad={() => setStatus("ok")}
      onError={() => setStatus("error")}
      className={cx("inline-block object-contain", className)}
    />
  );
}
