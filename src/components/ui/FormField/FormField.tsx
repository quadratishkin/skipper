import type { FormFieldProps } from "./types";
import "./FormField.scss";

export const FormField = ({
  label,
  htmlFor,
  children,
  className,
  labelClassName,
  labelRowClassName,
  error,
  errorClassName,
  errorId,
  labelAction,
  required = false,
}: FormFieldProps) => (
  <div className={["form-field", className].filter(Boolean).join(" ")}>
    <div
      className={["form-field__label-row", labelRowClassName]
        .filter(Boolean)
        .join(" ")}
    >
      {htmlFor ? (
        <label
          className={["form-field__label", labelClassName]
            .filter(Boolean)
            .join(" ")}
          htmlFor={htmlFor}
        >
          {label}
          {required && (
            <span className="form-field__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      ) : (
        <span
          className={["form-field__label", labelClassName]
            .filter(Boolean)
            .join(" ")}
        >
          {label}
          {required && (
            <span className="form-field__required" aria-hidden="true">
              *
            </span>
          )}
        </span>
      )}

      {labelAction}
    </div>

    {children}

    {error && (
      <span
        className={["form-field__error", errorClassName]
          .filter(Boolean)
          .join(" ")}
        id={errorId}
        role="alert"
      >
        {error}
      </span>
    )}
  </div>
);
