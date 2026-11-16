import { getButtonClassName } from "./buttonClassName";
import type { FormButtonProps } from "./types";
import "./FormButtons.scss";

export const DeleteButton = ({
  type = "button",
  className,
  children,
  ...props
}: FormButtonProps) => (
  <button
    {...props}
    type={type}
    className={getButtonClassName("delete", className)}
  >
    {children ?? "Удалить"}
  </button>
);
