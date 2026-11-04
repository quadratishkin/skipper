import type { ButtonHTMLAttributes } from "react";

import { getButtonClassName } from "./buttonClassName";
import "./FormButtons.scss";

type ExtraButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export const ExtraButton = ({
  type = "button",
  className,
  children,
  ...props
}: ExtraButtonProps) => (
  <button
    {...props}
    type={type}
    className={getButtonClassName("secondary", className)}
  >
    {children}
  </button>
);
