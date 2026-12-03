import type { ReactNode } from "react";

type AuthStatusProps = {
  tone: "success" | "error" | "info";
  children: ReactNode;
};

export const AuthStatus = ({ tone, children }: AuthStatusProps) => (
  <div
    className={`auth-form__status auth-form__status--${tone}`}
    role={tone === "error" ? "alert" : "status"}
  >
    {children}
  </div>
);
