import type { ButtonHTMLAttributes } from "react";

import { getButtonClassName } from "./buttonClassName";
import "./FormButtons.scss";

type DeleteButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export const DeleteButton = ({
  type = "button",
  className,
  children,
  ...props
}: DeleteButtonProps) => (
  <button
    {...props}
    type={type}
    className={getButtonClassName("delete", className)}
  >
    {children ?? "Удалить"}
  </button>
);
