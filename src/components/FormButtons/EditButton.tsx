import type { ButtonHTMLAttributes } from "react";

import { getButtonClassName } from "./buttonClassName";
import "./FormButtons.scss";

type EditButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export const EditButton = ({
  type = "button",
  className,
  children,
  ...props
}: EditButtonProps) => (
  <button
    {...props}
    type={type}
    className={getButtonClassName("edit", className)}
  >
    {children ?? "Редактировать"}
  </button>
);
