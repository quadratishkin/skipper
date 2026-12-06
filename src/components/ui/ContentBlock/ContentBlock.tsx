import type { AriaRole, PropsWithChildren } from "react";

import "./ContentBlock.scss";

type ContentBlockProps = PropsWithChildren<{
  className?: string;
  ariaLabel?: string;
  role?: AriaRole;
}>;

export const ContentBlock = ({
  children,
  className,
  ariaLabel,
  role,
}: ContentBlockProps) => {
  const classNames = ["content-block", className].filter(Boolean).join(" ");

  return (
    <section className={classNames} aria-label={ariaLabel} role={role}>
      {children}
    </section>
  );
};
