import { getButtonClassName } from "./buttonClassName";
import type { FormButtonProps } from "./types";
import "./FormButtons.scss";

export const ExtraButton = ({
  type = "button",
  className,
  children,
  ...props
}: FormButtonProps) => (
  <button
    {...props}
    type={type}
    className={getButtonClassName("secondary", className)}
  >
    {children}
  </button>
);
