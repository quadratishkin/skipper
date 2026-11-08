import { lazy, Suspense } from "react";

import type { MarkdownTextProps } from "./types";
import "./MarkdownText.scss";

const MarkdownPreview = lazy(async () => {
  const { default: MDEditor } = await import("@uiw/react-md-editor");

  return { default: MDEditor.Markdown };
});

export const MarkdownText = ({ source, className }: MarkdownTextProps) => {
  const classNames = ["markdown-text", className].filter(Boolean).join(" ");

  return (
    <Suspense fallback={<div className={classNames}>{source}</div>}>
      <MarkdownPreview
        className={classNames}
        source={source}
        wrapperElement={{ "data-color-mode": "light" }}
        skipHtml
      />
    </Suspense>
  );
};
