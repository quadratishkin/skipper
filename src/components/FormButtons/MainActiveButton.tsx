import type { ButtonHTMLAttributes } from "react";

import { getButtonClassName } from "./buttonClassName";
import "./FormButtons.scss";

type MainActiveButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export const MainActiveButton = ({
  type = "button",
  className,
  children,
  ...props
}: MainActiveButtonProps) => (
  <button
    {...props}
    type={type}
    className={getButtonClassName("primary", className)}
  >
    {children}
  </button>
);
