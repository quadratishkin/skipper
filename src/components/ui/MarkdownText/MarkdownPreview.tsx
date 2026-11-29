import {
  MDXEditor,
  codeBlockPlugin,
  codeMirrorPlugin,
  headingsPlugin,
  imagePlugin,
  linkPlugin,
  listsPlugin,
  quotePlugin,
  tablePlugin,
  thematicBreakPlugin,
} from "@mdxeditor/editor";
import "@mdxeditor/editor/style.css";

import type { MarkdownTextProps } from "./types";
import "./MarkdownText.scss";

const CODE_BLOCK_LANGUAGES: Record<string, string> = {
  "": "Текст",
  bash: "Bash",
  css: "CSS",
  html: "HTML",
  js: "JavaScript",
  json: "JSON",
  sql: "SQL",
  ts: "TypeScript",
  tsx: "TSX",
};

const translate = (key: string, defaultValue: string): string =>
  key === "contentArea.editableMarkdown" ? "Текст профиля" : defaultValue;

export const MarkdownPreview = ({ source, className }: MarkdownTextProps) => (
  <div className={className}>
    <MDXEditor
      markdown={source}
      readOnly
      suppressHtmlProcessing
      className="markdown-text__editor"
      contentEditableClassName="markdown-text__content"
      translation={translate}
      plugins={[
        headingsPlugin(),
        listsPlugin(),
        quotePlugin(),
        thematicBreakPlugin(),
        linkPlugin(),
        imagePlugin(),
        tablePlugin(),
        codeBlockPlugin(),
        codeMirrorPlugin({
          codeBlockLanguages: CODE_BLOCK_LANGUAGES,
          autoLoadLanguageSupport: false,
        }),
      ]}
    />
  </div>
);
