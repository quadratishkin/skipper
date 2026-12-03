import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { RiLockPasswordLine } from "react-icons/ri";
import { Link, useSearchParams } from "react-router";

import { getAuthFlowErrorMessage, resetPassword } from "../../api/auth";
import {
  resetPasswordSchema,
  type ResetPasswordForm,
} from "../../api/authSchema";
import { ROUTES } from "../../constants/routes";
import { AuthCard } from "../AuthPage/components/AuthCard";
import { AuthField } from "../AuthPage/components/AuthField";
import { AuthStatus } from "../AuthPage/components/AuthStatus";

export const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const [isDone, setIsDone] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [visiblePasswords, setVisiblePasswords] = useState({
    newPassword: false,
    passwordRepeat: false,
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", passwordRepeat: "" },
  });

  const togglePassword = (field: keyof typeof visiblePasswords) => {
    setVisiblePasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const onSubmit = async ({ newPassword }: ResetPasswordForm) => {
    setSubmitError(null);

    try {
      await resetPassword(token, newPassword);
      setIsDone(true);
    } catch (error) {
      setSubmitError(
        getAuthFlowErrorMessage(
          error,
          "Не удалось изменить пароль. Запросите новую ссылку.",
        ),
      );
    }
  };

  if (!token) {
    return (
      <AuthCard
        title="Ссылка недействительна"
        description="В ссылке нет токена для сброса пароля."
        icon={<RiLockPasswordLine size={32} aria-hidden="true" />}
      >
        <AuthStatus tone="error">
          Запросите новое письмо для восстановления пароля.
        </AuthStatus>

        <div className="auth-form__btns">
          <Link className="auth-form__btn" to={ROUTES.forgotPassword}>
            Запросить новую ссылку
          </Link>
        </div>
      </AuthCard>
    );
  }

  if (isDone) {
    return (
      <AuthCard
        title="Пароль изменён"
        description="Теперь можно войти в аккаунт с новым паролем."
        icon={<RiLockPasswordLine size={32} aria-hidden="true" />}
      >
        <AuthStatus tone="success">
          Пароль успешно обновлён. Все активные сеансы завершены.
        </AuthStatus>

        <div className="auth-form__btns">
          <Link className="auth-form__btn" to={ROUTES.auth}>
            Войти в систему
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Новый пароль"
      description="Придумайте новый пароль для входа в аккаунт."
      icon={<RiLockPasswordLine size={32} aria-hidden="true" />}
    >
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="auth-form__block">
          <AuthField
            id="reset-password"
            label="Новый пароль"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            icon={RiLockPasswordLine}
            error={errors.newPassword?.message}
            registration={register("newPassword")}
            passwordToggle={{
              isVisible: visiblePasswords.newPassword,
              onToggle: () => togglePassword("newPassword"),
            }}
          />

          <AuthField
            id="reset-password-repeat"
            label="Повторите пароль"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            icon={RiLockPasswordLine}
            error={errors.passwordRepeat?.message}
            registration={register("passwordRepeat")}
            passwordToggle={{
              isVisible: visiblePasswords.passwordRepeat,
              onToggle: () => togglePassword("passwordRepeat"),
            }}
          />
        </div>

        {submitError && <AuthStatus tone="error">{submitError}</AuthStatus>}

        <div className="auth-form__btns">
          <button
            className="auth-form__btn"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Сохранение..." : "Сохранить новый пароль"}
          </button>
        </div>
      </form>
    </AuthCard>
  );
};
