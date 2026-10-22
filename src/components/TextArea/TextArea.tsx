import "./TextArea.scss";
import type { TextAreaProps } from "./types";

export const TextArea = ({
  id,
  name,
  defaultValue,
  ariaLabel,
  placeholder,
  className,
  onChange,
}: TextAreaProps) => {
  const classNames = ["text-area", className].filter(Boolean).join(" ");

  return (
    <textarea
      id={id}
      name={name}
      className={classNames}
      placeholder={placeholder}
      defaultValue={defaultValue}
      aria-label={ariaLabel}
      onChange={(event) => onChange?.(event.target.value)}
    />
  );
};
