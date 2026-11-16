import type { ButtonVariant } from "./types";

export const getButtonClassName = (
  variant: ButtonVariant,
  className?: string,
): string =>
  ["form-button", `form-button--${variant}`, className]
    .filter(Boolean)
    .join(" ");
