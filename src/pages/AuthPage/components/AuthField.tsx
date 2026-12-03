import type { UseFormRegisterReturn } from "react-hook-form";
import type { IconType } from "react-icons";
import { RiEyeLine, RiEyeOffLine } from "react-icons/ri";

type AuthFieldProps = {
  id: string;
  label: string;
  type: "email" | "password" | "text";
  placeholder: string;
  autoComplete?: string;
  icon: IconType;
  error?: string;
  registration: UseFormRegisterReturn;
  passwordToggle?: {
    isVisible: boolean;
    onToggle: () => void;
  };
};

export const AuthField = ({
  id,
  label,
  type,
  placeholder,
  autoComplete,
  icon: Icon,
  error,
  registration,
  passwordToggle,
}: AuthFieldProps) => (
  <div className="auth-form__input">
    <label className="auth-form__label" htmlFor={id}>
      {label}
    </label>

    <div className="auth-form__field-wrapper">
      <Icon className="auth-form__icon" size={24} aria-hidden="true" />

      <input
        id={id}
        type={passwordToggle?.isVisible ? "text" : type}
        className={`auth-form__field${
          type === "password" ? " auth-form__field--password" : ""
        }`}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        {...registration}
      />

      {passwordToggle && (
        <button
          type="button"
          className="auth-form__eye"
          onClick={passwordToggle.onToggle}
          aria-label={
            passwordToggle.isVisible ? "Скрыть пароль" : "Показать пароль"
          }
        >
          {passwordToggle.isVisible ? (
            <RiEyeOffLine size={20} />
          ) : (
            <RiEyeLine size={20} />
          )}
        </button>
      )}
    </div>

    {error && <span className="auth-form__error">{error}</span>}
  </div>
);
