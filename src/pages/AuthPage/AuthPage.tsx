import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { RiEyeLine, RiEyeOffLine, RiUser3Line } from "react-icons/ri";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";

import {
  AUTH_FIELDS,
  AUTH_TOGGLE_ITEMS,
  DEFAULT_MODE,
  EMPTY_FORM,
} from "./consts";
import type { AuthFieldName, AuthMode } from "./types";
import { ApiError, type ApiErrorFields } from "../../api/ApiError";
import { getMe, login, register as registerUser } from "../../api/auth";
import {
  loginSchema,
  registerSchema,
  type AuthFormData,
  type LoginForm,
  type RegisterForm,
} from "../../api/authSchema";
import { setAccessToken } from "../../api/token";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { DOCUMENTS } from "../../constants/documents";
import { ROUTES } from "../../constants/routes";
import { AUTH_ERROR_MESSAGES } from "../../data/AuthErrors";
import { useAuth } from "../../hooks/useAuth";
import "./AuthPage.scss";

const SERVER_FIELD_MAP: Partial<Record<string, AuthFieldName>> = {
  email: "email",
  name: "name",
  last_name: "last_name",
  password: "password",
};

export const AuthPage = () => {
  const [mode, setMode] = useState<AuthMode>(DEFAULT_MODE);
  const [visiblePasswords, setVisiblePasswords] = useState<
    Partial<Record<AuthFieldName, boolean>>
  >({});
  const [authError, setAuthError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user, isLoading, setUser } = useAuth();

  const isLogin = mode === "login";

  useEffect(() => {
    if (!isLoading && user) {
      navigate(ROUTES.profile, { replace: true });
    }
  }, [isLoading, user, navigate]);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormData>({
    resolver: zodResolver(isLogin ? loginSchema : registerSchema),
    defaultValues: EMPTY_FORM,
  });

  const fieldErrors = errors as FieldErrors<RegisterForm>;

  const handleModeChange = (newMode: AuthMode) => {
    if (newMode === mode) return;
    setMode(newMode);
    setVisiblePasswords({});
    setAuthError(null);
    reset(EMPTY_FORM);
  };

  const togglePassword = (name: AuthFieldName) => {
    setVisiblePasswords((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const completeLogin = async ({ email, password }: LoginForm) => {
    await login({ email, password });

    try {
      const me = await getMe();
      setUser(me);
      toast.success("Добро пожаловать!");
    } catch (error) {
      // Не оставляем access-токен, если пользователя получить не удалось
      setAccessToken(null);
      throw error;
    }
  };

  const applyServerFieldErrors = (fields?: ApiErrorFields): boolean => {
    if (!fields) return false;

    let applied = false;

    Object.entries(fields).forEach(([serverField, value]) => {
      const field = SERVER_FIELD_MAP[serverField];
      const message = Array.isArray(value) ? value[0] : value;

      if (!field || !message) return;

      setError(field, { type: "server", message });
      applied = true;
    });

    return applied;
  };

  const onSubmit = async (data: AuthFormData) => {
    setAuthError(null);
    clearErrors();

    try {
      if (isLogin) {
        await completeLogin(data as LoginForm);
      } else {
        const { email, password, name, last_name } = data as RegisterForm;
        await registerUser({ email, password, name, last_name });
        // После регистрации не авторизуем: сначала нужно подтвердить email.
        navigate(ROUTES.verifyEmail, {
          replace: true,
          state: { email, justRegistered: true },
        });
      }
    } catch (error) {
      if (error instanceof ApiError && applyServerFieldErrors(error.fields)) {
        return;
      }

      const message =
        error instanceof ApiError
          ? (AUTH_ERROR_MESSAGES[error.code] ?? "Что-то пошло не так")
          : "Что-то пошло не так";

      setAuthError(message);
    }
  };

  return (
    <section className="auth">
      <div className="container">
        <div className="auth__wrapper">
          {/* Иконка профиля */}
          <div className="auth__icon">
            <RiUser3Line size={32} />
          </div>

          <TitleElem level={1} className="auth__title">
            Личный кабинет
          </TitleElem>

          <DescriptionElem className="auth__description">
            Авторизуйтесь для управления анкетами, консультациями и
            персональными данными.
          </DescriptionElem>

          {/* Переключатель */}
          <div
            className="auth-toggle"
            role="tablist"
            aria-label="Переключение между входом и регистрацией"
          >
            <div
              className={`auth-toggle__slider${
                !isLogin ? " auth-toggle__slider--active-reg" : ""
              }`}
            />
            {AUTH_TOGGLE_ITEMS.map(({ mode: itemMode, label }) => {
              const isActive = mode === itemMode;
              return (
                <button
                  key={itemMode}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`auth-toggle__btn${
                    isActive ? " auth-toggle__btn--active" : ""
                  }`}
                  onClick={() => handleModeChange(itemMode)}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <form
            className="auth-form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <div className="auth-form__block">
              {AUTH_FIELDS.filter(
                (field) => !field.registerOnly || !isLogin,
              ).map((field) => {
                const error = fieldErrors[field.name];
                const isPassword = field.type === "password";
                const isPasswordVisible = Boolean(visiblePasswords[field.name]);
                const Icon = field.icon;
                const fieldAuthError =
                  field.name === "email" ? authError : null;
                const errorMessage = error?.message ?? fieldAuthError;

                return (
                  <div className="auth-form__input" key={field.name}>
                    <label
                      className="auth-form__label"
                      htmlFor={`auth-${field.name}`}
                    >
                      {field.label}
                    </label>
                    <div className="auth-form__field-wrapper">
                      <Icon className="auth-form__icon" size={24} />
                      <input
                        id={`auth-${field.name}`}
                        type={
                          isPassword && isPasswordVisible ? "text" : field.type
                        }
                        className={`auth-form__field${
                          isPassword ? " auth-form__field--password" : ""
                        }`}
                        placeholder={field.placeholder}
                        autoComplete={
                          field.name === "password" && !isLogin
                            ? "new-password"
                            : field.autoComplete
                        }
                        aria-invalid={!!errorMessage}
                        {...register(
                          field.name,
                          field.name === "email"
                            ? { onChange: () => setAuthError(null) }
                            : undefined,
                        )}
                      />
                      {isPassword && (
                        <button
                          type="button"
                          className="auth-form__eye"
                          onClick={() => togglePassword(field.name)}
                          aria-label={
                            isPasswordVisible
                              ? "Скрыть пароль"
                              : "Показать пароль"
                          }
                        >
                          {isPasswordVisible ? (
                            <RiEyeOffLine size={20} />
                          ) : (
                            <RiEyeLine size={20} />
                          )}
                        </button>
                      )}
                    </div>
                    {errorMessage && (
                      <span className="auth-form__error">{errorMessage}</span>
                    )}
                  </div>
                );
              })}
            </div>

            {!isLogin && (
              <>
                <div className="auth-form__agreement">
                  <div className="auth-form__checkbox-row">
                    <input
                      id="auth-agreement"
                      type="checkbox"
                      className="auth-form__checkbox"
                      aria-invalid={Boolean(fieldErrors.agreement)}
                      aria-describedby={
                        fieldErrors.agreement
                          ? "auth-agreement-error"
                          : undefined
                      }
                      {...register("agreement")}
                    />

                    <label
                      htmlFor="auth-agreement"
                      className="auth-form__checkbox-label"
                    >
                      Я согласен с{" "}
                      <Link
                        to={DOCUMENTS.privacy.route}
                        onClick={(event) => event.stopPropagation()}
                      >
                        Политикой обработки персональных данных
                      </Link>{" "}
                      и{" "}
                      <Link
                        to={DOCUMENTS.terms.route}
                        onClick={(event) => event.stopPropagation()}
                      >
                        Пользовательским соглашением
                      </Link>
                      .
                    </label>
                  </div>

                  {fieldErrors.agreement?.message && (
                    <span
                      id="auth-agreement-error"
                      className="auth-form__error"
                    >
                      {fieldErrors.agreement.message}
                    </span>
                  )}
                </div>

                <div className="auth-form__agreement auth-form__agreement--separate">
                  <div className="auth-form__checkbox-row">
                    <input
                      id="auth-distribution-agreement"
                      type="checkbox"
                      className="auth-form__checkbox"
                      aria-invalid={Boolean(fieldErrors.distributionAgreement)}
                      aria-describedby={
                        fieldErrors.distributionAgreement
                          ? "auth-distribution-agreement-error"
                          : undefined
                      }
                      {...register("distributionAgreement")}
                    />

                    <label
                      htmlFor="auth-distribution-agreement"
                      className="auth-form__checkbox-label"
                    >
                      Я даю отдельное согласие на распространение персональных
                      данных в публичном профиле в соответствии с{" "}
                      <Link
                        to={DOCUMENTS.distribution.route}
                        onClick={(event) => event.stopPropagation()}
                      >
                        Согласием на распространение данных
                      </Link>
                      .
                    </label>
                  </div>

                  {fieldErrors.distributionAgreement?.message && (
                    <span
                      id="auth-distribution-agreement-error"
                      className="auth-form__error"
                    >
                      {fieldErrors.distributionAgreement.message}
                    </span>
                  )}
                </div>
              </>
            )}

            <div className="auth-form__btns">
              <button
                className="auth-form__btn"
                type="submit"
                aria-label={
                  isSubmitting
                    ? isLogin
                      ? "Выполняется вход"
                      : "Выполняется регистрация"
                    : isLogin
                      ? "войти"
                      : "зарегистрироваться"
                }
                aria-busy={isSubmitting}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="auth-form__dots" aria-hidden="true">
                    <span className="auth-form__dot" />
                    <span className="auth-form__dot" />
                    <span className="auth-form__dot" />
                  </span>
                ) : isLogin ? (
                  "Войти в систему"
                ) : (
                  "Зарегистрироваться"
                )}
              </button>
            </div>

            {isLogin && (
              <div className="auth-form__forgot">
                <Link className="auth-form__link" to={ROUTES.forgotPassword}>
                  Забыли пароль?
                </Link>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};
