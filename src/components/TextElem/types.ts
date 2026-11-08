import type { CSSProperties } from "react";

export type TextFont = "inter" | "grotesk" | "mono";

export type TextStyleOptions = {
  align?: CSSProperties["textAlign"];
  fontWeight?: number;
  fontSize?: string | number;
  lineHeight?: string | number;
  font?: TextFont;
  letterSpacing?: string;
};
