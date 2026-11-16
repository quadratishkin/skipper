import { getButtonClassName } from "./buttonClassName";
import type { FormButtonProps } from "./types";
import "./FormButtons.scss";

export const EditButton = ({
  type = "button",
  className,
  children,
  ...props
}: FormButtonProps) => (
  <button
    {...props}
    type={type}
    className={getButtonClassName("edit", className)}
  >
    {children ?? "Редактировать"}
  </button>
);
