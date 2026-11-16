import type { StepItemProps } from "./types";
import { DescriptionElem } from "../TextElem/Description/DescriptionElem";
import { TitleElem } from "../TextElem/Title/TitleElem";
import "./StepItem.scss";

const BASE_CLASS: Record<StepItemProps["variant"], string> = {
  process: "process-step",
  "become-expert": "become-expert-step",
};

export const StepItem = ({ variant, number, title, text }: StepItemProps) => {
  const baseClass = BASE_CLASS[variant];

  const content = (
    <>
      <TitleElem level={3} className={`${baseClass}__title`}>
        {title}
      </TitleElem>
      <DescriptionElem className={`${baseClass}__text`}>{text}</DescriptionElem>
    </>
  );

  return (
    <li className={baseClass}>
      <span className={`${baseClass}__number`}>{number}</span>
      {variant === "become-expert" ? (
        <div className={`${baseClass}__body`}>{content}</div>
      ) : (
        content
      )}
    </li>
  );
};
