import type { ReactNode } from "react";

export type FormFieldProps = {
  label: ReactNode;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
  labelClassName?: string;
  labelRowClassName?: string;
  error?: ReactNode;
  errorClassName?: string;
  errorId?: string;
  labelAction?: ReactNode;
  required?: boolean;
};
