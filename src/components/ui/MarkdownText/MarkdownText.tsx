import { lazy, Suspense } from "react";

import type { MarkdownTextProps } from "./types";
import "./MarkdownText.scss";

const MarkdownPreview = lazy(async () => {
  const preview = await import("./MarkdownPreview");

  return { default: preview.MarkdownPreview };
});

export const MarkdownText = ({ source, className }: MarkdownTextProps) => {
  const classNames = ["markdown-text", className].filter(Boolean).join(" ");

  return (
    <Suspense fallback={<div className={classNames}>{source}</div>}>
      <MarkdownPreview key={source} source={source} className={classNames} />
    </Suspense>
  );
};
