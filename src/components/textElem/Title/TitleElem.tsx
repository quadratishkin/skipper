import "./TitleElem.scss";
import { buildTextStyle } from "../utils";
import type { TitleElemProps } from "./types";

const TAGS: Record<
  1 | 2 | 3 | 4 | 5 | 6,
  "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
> = {
  1: "h1",
  2: "h2",
  3: "h3",
  4: "h4",
  5: "h5",
  6: "h6",
};

export const TitleElem = ({
  children,
  level = 1,
  align,
  fontWeight,
  fontSize,
  font,
  letterSpacing,
  className,
}: TitleElemProps) => {
  const Tag = TAGS[level];
  const style = buildTextStyle({
    align,
    fontWeight,
    fontSize,
    font,
    letterSpacing,
  });

  const classNames = ["title-elem", `title-elem--${level}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag className={classNames} style={style}>
      {children}
    </Tag>
  );
};
