import { getButtonClassName } from "./buttonClassName";
import type { FormButtonProps } from "./types";
import "./FormButtons.scss";

export const MainActiveButton = ({
  type = "button",
  className,
  children,
  ...props
}: FormButtonProps) => (
  <button
    {...props}
    type={type}
    className={getButtonClassName("primary", className)}
  >
    {children}
  </button>
);
