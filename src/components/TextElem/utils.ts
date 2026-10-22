import type { CSSProperties } from "react";

import { FONT_FAMILY } from "./consts";
import type { TextFont } from "./types";

type TextStyleOptions = {
  align?: "left" | "center" | "right";
  fontWeight?: number;
  fontSize?: string | number;
  lineHeight?: string | number;
  font?: TextFont;
  letterSpacing?: string;
};

export const buildTextStyle = ({
  align,
  fontWeight,
  fontSize,
  lineHeight,
  font,
  letterSpacing,
}: TextStyleOptions): CSSProperties => {
  const style: CSSProperties = {};

  if (font) style.fontFamily = FONT_FAMILY[font];
  if (align) style.textAlign = align;
  if (fontWeight) style.fontWeight = fontWeight;
  if (fontSize) style.fontSize = fontSize;
  if (lineHeight) style.lineHeight = lineHeight;
  if (letterSpacing) style.letterSpacing = letterSpacing;

  return style;
};
