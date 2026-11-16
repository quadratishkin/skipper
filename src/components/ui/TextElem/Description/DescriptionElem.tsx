import "./DescriptionElem.scss";
import { buildTextStyle } from "../utils";
import type { DescriptionElemProps } from "./types";

export const DescriptionElem = ({
  children,
  align,
  fontWeight,
  fontSize,
  lineHeight,
  font,
  letterSpacing,
  className,
}: DescriptionElemProps) => {
  const style = buildTextStyle({
    align,
    fontWeight,
    fontSize,
    lineHeight,
    font,
    letterSpacing,
  });

  const classNames = ["description-elem", className].filter(Boolean).join(" ");

  return (
    <p className={classNames} style={style}>
      {children}
    </p>
  );
};
