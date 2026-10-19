import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  RiUser3Line,
  RiMailLine,
  RiLockLine,
  RiEyeLine,
  RiEyeOffLine,
} from "react-icons/ri";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import { AUTH_TOGGLE_ITEMS, DEFAULT_MODE, EMPTY_FORM } from "./consts";
import type { AuthMode } from "./types";
import { ApiError } from "../../api/ApiError";
import { getMe, login, register as registerUser } from "../../api/auth";
import {
  loginSchema,
  registerSchema,
  type AuthFormData,
  type LoginForm,
  type RegisterForm,
} from "../../api/authSchema";
import { DescriptionElem } from "../../components/textElem/Description/DescriptionElem";
import { TitleElem } from "../../components/textElem/Title/TitleElem";
import { AUTH_ERROR_MESSAGES } from "../../data/AuthErrors";
import "./AuthPage.scss";
import { useAuth } from "../../hooks/useAuth";

export const AuthPage = () => {
  const [mode, setMode] = useState<AuthMode>(DEFAULT_MODE);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordRepeat, setShowPasswordRepeat] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const isLogin = mode === "login";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormData>({
    resolver: zodResolver(isLogin ? loginSchema : registerSchema),
    defaultValues: EMPTY_FORM,
  });

  const handleModeChange = (newMode: AuthMode) => {
    if (newMode === mode) return;
    setMode(newMode);
    setShowPassword(false);
    setShowPasswordRepeat(false);
    setAuthError(null);
    reset(EMPTY_FORM);
  };

  const completeLogin = async ({ email, password }: LoginForm) => {
    await login({ email, password });
    const me = await getMe();
    setUser(me);
    toast.success("Добро пожаловать!");
    navigate("/profile");
  };

  const onSubmit = async (data: AuthFormData) => {
    setAuthError(null);

    try {
      if (isLogin) {
        await completeLogin(data as LoginForm);
      } else {
        const { email, password, name, last_name } = data as RegisterForm;
        await registerUser({ email, password, name, last_name });
        // После успешной регистрации сразу авторизуем пользователя
        await completeLogin({ email, password });
      }
    } catch (error) {
      const message =
        error instanceof ApiError
          ? AUTH_ERROR_MESSAGES[error.code] ?? "Что-то пошло не так"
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

          <TitleElem
            align="center"
            level={1}
            font="grotesk"
            fontWeight={700}
            fontSize={24}
          >
            Личный кабинет
          </TitleElem>

          <DescriptionElem align="center" className="auth__description">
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
              {/* Логин */}
              <div className="auth-form__input">
                <label className="auth-form__label" htmlFor="authEmail">
                  Телефон или адрес почты
                </label>
                <div className="auth-form__field-wrapper">
                  <RiMailLine className="auth-form__icon" size={24} />
                  <input
                    type="text"
                    className="auth-form__field"
                    placeholder="name@example.ru"
                    id="authEmail"
                    aria-invalid={!!errors.email || !!authError}
                    {...register("email", {
                      onChange: () => setAuthError(null),
                    })}
                  />
                </div>
                {(errors.email || authError) && (
                  <span className="auth-form__error">
                    {errors.email?.message ?? authError}
                  </span>
                )}
              </div>

              {!isLogin && (
                <>
                  <div className="auth-form__input">
                    <label className="auth-form__label" htmlFor="authName">
                      Имя
                    </label>
                    <div className="auth-form__field-wrapper">
                      <RiUser3Line className="auth-form__icon" size={24} />
                      <input
                        type="text"
                        className="auth-form__field"
                        placeholder="Иван"
                        id="authName"
                        aria-invalid={"name" in errors && !!errors.name}
                        {...register("name")}
                      />
                    </div>
                    {"name" in errors && errors.name && (
                      <span className="auth-form__error">
                        {errors.name.message}
                      </span>
                    )}
                  </div>

                  <div className="auth-form__input">
                    <label className="auth-form__label" htmlFor="authLastName">
                      Фамилия
                    </label>
                    <div className="auth-form__field-wrapper">
                      <RiUser3Line className="auth-form__icon" size={24} />
                      <input
                        type="text"
                        className="auth-form__field"
                        placeholder="Иванов"
                        id="authLastName"
                        aria-invalid={
                          "last_name" in errors && !!errors.last_name
                        }
                        {...register("last_name")}
                      />
                    </div>
                    {"last_name" in errors && errors.last_name && (
                      <span className="auth-form__error">
                        {errors.last_name.message}
                      </span>
                    )}
                  </div>
                </>
              )}

              {/* Пароль */}
              <div className="auth-form__input">
                <label className="auth-form__label" htmlFor="authPassword">
                  Пароль
                </label>
                <div className="auth-form__field-wrapper">
                  <RiLockLine className="auth-form__icon" size={24} />
                  <input
                    type={showPassword ? "text" : "password"}
                    className="auth-form__field auth-form__field--password"
                    placeholder="••••••••"
                    id="authPassword"
                    aria-invalid={!!errors.password}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    className="auth-form__eye"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Скрыть пароль" : "Показать пароль"
                    }
                  >
                    {showPassword ? (
                      <RiEyeOffLine size={20} />
                    ) : (
                      <RiEyeLine size={20} />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <span className="auth-form__error">
                    {errors.password.message}
                  </span>
                )}
              </div>

              {/* Повтор пароля — только для регистрации */}
              {!isLogin && (
                <div className="auth-form__input">
                  <label
                    className="auth-form__label"
                    htmlFor="authPasswordRepeat"
                  >
                    Повторите пароль
                  </label>
                  <div className="auth-form__field-wrapper">
                    <RiLockLine className="auth-form__icon" size={24} />
                    <input
                      type={showPasswordRepeat ? "text" : "password"}
                      className="auth-form__field auth-form__field--password"
                      placeholder="••••••••"
                      id="authPasswordRepeat"
                      aria-invalid={
                        "passwordRepeat" in errors && !!errors.passwordRepeat
                      }
                      {...register("passwordRepeat")}
                    />
                    <button
                      type="button"
                      className="auth-form__eye"
                      onClick={() => setShowPasswordRepeat((prev) => !prev)}
                      aria-label={
                        showPasswordRepeat ? "Скрыть пароль" : "Показать пароль"
                      }
                    >
                      {showPasswordRepeat ? (
                        <RiEyeOffLine size={20} />
                      ) : (
                        <RiEyeLine size={20} />
                      )}
                    </button>
                  </div>
                  {"passwordRepeat" in errors && errors.passwordRepeat && (
                    <span className="auth-form__error">
                      {errors.passwordRepeat.message}
                    </span>
                  )}
                </div>
              )}
            </div>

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
          </form>
        </div>
      </div>
    </section>
  );
};
