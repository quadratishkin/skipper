import type { CSSProperties } from "react";

import { FONT_FAMILY } from "./consts";
import type { TextStyleOptions } from "./types";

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
