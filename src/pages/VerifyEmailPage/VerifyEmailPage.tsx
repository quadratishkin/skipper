import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { RiMailCheckLine, RiMailLine } from "react-icons/ri";
import { Link, useLocation, useSearchParams } from "react-router";
import { toast } from "sonner";

import { ApiError } from "../../api/ApiError";
import {
  getAuthFlowErrorMessage,
  resendEmailVerification,
  verifyEmail,
} from "../../api/auth";
import {
  emailRequestSchema,
  type EmailRequestForm,
} from "../../api/authSchema";
import { ROUTES } from "../../constants/routes";
import {
  VERIFY_EMAIL_COOLDOWN_SECONDS,
  VERIFY_EMAIL_COOLDOWN_STORAGE_KEY,
} from "../../constants/values";
import { useAuth } from "../../hooks/useAuth";
import { AuthCard } from "../AuthPage/components/AuthCard";
import { AuthField } from "../AuthPage/components/AuthField";
import { AuthStatus } from "../AuthPage/components/AuthStatus";

type VerifyStatus =
  "ready" | "checking" | "success" | "error" | "missing" | "awaiting";

type VerifyEmailLocationState = {
  email?: string;
  justRegistered?: boolean;
};

const createCooldownUntil = (): number =>
  Date.now() + VERIFY_EMAIL_COOLDOWN_SECONDS * 1000;

const getStoredCooldownUntil = (): number | null => {
  try {
    const value = Number(
      localStorage.getItem(VERIFY_EMAIL_COOLDOWN_STORAGE_KEY),
    );

    return Number.isFinite(value) && value > Date.now() ? value : null;
  } catch {
    return null;
  }
};

export const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const token = searchParams.get("token")?.trim() ?? "";
  const locationState = location.state as VerifyEmailLocationState | null;
  const registeredEmail = locationState?.email?.trim() ?? "";
  const justRegistered = Boolean(locationState?.justRegistered);
  const { user } = useAuth();
  const [status, setStatus] = useState<VerifyStatus>(() => {
    if (token) return "ready";
    if (justRegistered && registeredEmail) return "awaiting";
    return "missing";
  });
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [resendError, setResendError] = useState<string | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(
    getStoredCooldownUntil,
  );
  const [cooldownLeft, setCooldownLeft] = useState(() => {
    const until = getStoredCooldownUntil();

    return until ? Math.max(0, Math.ceil((until - Date.now()) / 1000)) : 0;
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EmailRequestForm>({
    resolver: zodResolver(emailRequestSchema),
    defaultValues: { email: registeredEmail || user?.email || "" },
  });

  useEffect(() => {
    if (!registeredEmail && user?.email) {
      setValue("email", user.email);
    }
  }, [registeredEmail, user?.email, setValue]);

  useEffect(() => {
    if (!cooldownUntil) return;

    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));

      setCooldownLeft(left);

      if (left === 0) {
        setCooldownUntil(null);

        try {
          localStorage.removeItem(VERIFY_EMAIL_COOLDOWN_STORAGE_KEY);
        } catch {
          /* localStorage может быть недоступен */
        }
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldownUntil]);

  const onResend = async ({ email }: EmailRequestForm) => {
    if (cooldownLeft > 0) return;

    setResendError(null);

    try {
      await resendEmailVerification(email);

      const until = createCooldownUntil();

      setCooldownUntil(until);
      setCooldownLeft(VERIFY_EMAIL_COOLDOWN_SECONDS);

      try {
        localStorage.setItem(VERIFY_EMAIL_COOLDOWN_STORAGE_KEY, String(until));
      } catch {
        /* localStorage может быть недоступен */
      }

      toast.success("Письмо отправлено на почту");
    } catch (error) {
      setResendError(
        getAuthFlowErrorMessage(
          error,
          "Не удалось отправить письмо. Попробуйте позже.",
        ),
      );
    }
  };

  const handleConfirm = async () => {
    if (!token || status === "checking") return;

    setStatus("checking");
    setVerifyError(null);

    try {
      await verifyEmail(token);
      setStatus("success");
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code === "email_already_verified"
      ) {
        setStatus("success");
        return;
      }

      setStatus("error");
      setVerifyError(
        getAuthFlowErrorMessage(
          error,
          "Не удалось подтвердить email. Запросите новое письмо.",
        ),
      );
    }
  };

  const targetRoute = user ? ROUTES.profile : ROUTES.auth;
  const targetLabel = user ? "Перейти в профиль" : "Войти в систему";

  const renderResendForm = () => (
    <form className="auth-form" onSubmit={handleSubmit(onResend)} noValidate>
      <div className="auth-form__block">
        <AuthField
          id="verify-email"
          label="Электронная почта"
          type="email"
          placeholder="name@example.ru"
          autoComplete="email"
          icon={RiMailLine}
          error={errors.email?.message}
          registration={register("email")}
        />
      </div>

      {resendError && <AuthStatus tone="error">{resendError}</AuthStatus>}

      <div className="auth-form__btns">
        <button
          className="auth-form__btn"
          type="submit"
          disabled={isSubmitting || cooldownLeft > 0}
        >
          {isSubmitting
            ? "Отправка..."
            : cooldownLeft > 0
              ? `Повторить через ${cooldownLeft} с`
              : "Отправить письмо"}
        </button>

        <Link className="auth-form__link" to={ROUTES.auth}>
          Вернуться ко входу
        </Link>
      </div>
    </form>
  );

  if (status === "ready") {
    return (
      <AuthCard
        title="Подтверждение почты"
        description="Нажмите на кнопку, чтобы подтвердить почту."
        icon={<RiMailCheckLine size={32} aria-hidden="true" />}
      >
        <div className="auth-form__btns">
          <button
            className="auth-form__btn"
            type="button"
            onClick={() => void handleConfirm()}
          >
            Подтвердить email
          </button>

          <Link className="auth-form__link" to={ROUTES.auth}>
            Вернуться ко входу
          </Link>
        </div>
      </AuthCard>
    );
  }

  if (status === "checking") {
    return (
      <AuthCard
        title="Подтверждение почты"
        description="Подтверждаем почту…"
        icon={<RiMailCheckLine size={32} aria-hidden="true" />}
      >
        <AuthStatus tone="info">Это займёт несколько секунд.</AuthStatus>
      </AuthCard>
    );
  }

  if (status === "awaiting") {
    return (
      <AuthCard
        title="Подтверждение почты"
        icon={<RiMailCheckLine size={32} aria-hidden="true" />}
      >
        {renderResendForm()}
      </AuthCard>
    );
  }

  if (status === "success") {
    return (
      <AuthCard
        title="Почта подтверждена"
        description="Почта успешно подтверждена, аккаунт готов к использованию."
        icon={<RiMailCheckLine size={32} aria-hidden="true" />}
      >
        <AuthStatus tone="success">Подтверждение почты завершено.</AuthStatus>

        <div className="auth-form__btns">
          <Link className="auth-form__btn" to={targetRoute}>
            {targetLabel}
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Подтверждение почты"
      description="Ссылка недействительна или устарела. Запросите новое письмо."
      icon={<RiMailCheckLine size={32} aria-hidden="true" />}
    >
      {status === "missing" ? (
        <AuthStatus tone="info">В ссылке нет токена подтверждения.</AuthStatus>
      ) : (
        <AuthStatus tone="error">
          {verifyError ?? "Не удалось подтвердить email."}
        </AuthStatus>
      )}

      {renderResendForm()}
    </AuthCard>
  );
};
