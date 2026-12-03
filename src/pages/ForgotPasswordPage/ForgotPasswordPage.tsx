import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { RiLockPasswordLine, RiMailLine } from "react-icons/ri";
import { Link } from "react-router";

import { getAuthFlowErrorMessage, requestPasswordReset } from "../../api/auth";
import {
  emailRequestSchema,
  type EmailRequestForm,
} from "../../api/authSchema";
import { ROUTES } from "../../constants/routes";
import { AuthCard } from "../AuthPage/components/AuthCard";
import { AuthField } from "../AuthPage/components/AuthField";
import { AuthStatus } from "../AuthPage/components/AuthStatus";

export const ForgotPasswordPage = () => {
  const [isSent, setIsSent] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailRequestForm>({
    resolver: zodResolver(emailRequestSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async ({ email }: EmailRequestForm) => {
    setSubmitError(null);

    try {
      await requestPasswordReset(email);
      setIsSent(true);
    } catch (error) {
      setSubmitError(
        getAuthFlowErrorMessage(
          error,
          "Не удалось отправить письмо. Попробуйте позже.",
        ),
      );
    }
  };

  if (isSent) {
    return (
      <AuthCard
        title="Письмо отправлено"
        description="Проверьте почту и перейдите по ссылке из письма."
        icon={<RiLockPasswordLine size={32} aria-hidden="true" />}
      >
        <AuthStatus tone="success">
          Если аккаунт с такой почтой существует, мы отправили инструкцию для
          сброса пароля.
        </AuthStatus>

        <div className="auth-form__btns">
          <Link className="auth-form__link" to={ROUTES.auth}>
            Вернуться ко входу
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Восстановление пароля"
      description="Введите email, указанный при регистрации, и мы отправим ссылку для сброса пароля."
      icon={<RiLockPasswordLine size={32} aria-hidden="true" />}
    >
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="auth-form__block">
          <AuthField
            id="forgot-email"
            label="Электронная почта"
            type="email"
            placeholder="name@example.ru"
            autoComplete="email"
            icon={RiMailLine}
            error={errors.email?.message}
            registration={register("email")}
          />
        </div>

        {submitError && <AuthStatus tone="error">{submitError}</AuthStatus>}

        <div className="auth-form__btns">
          <button
            className="auth-form__btn"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Отправка..." : "Отправить ссылку"}
          </button>

          <Link className="auth-form__link" to={ROUTES.auth}>
            Вернуться ко входу
          </Link>
        </div>
      </form>
    </AuthCard>
  );
};
