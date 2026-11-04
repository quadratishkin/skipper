import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { RiCloseLine, RiEyeLine, RiEyeOffLine } from "react-icons/ri";

import { deleteAccount, getDeleteAccountErrorMessage } from "../../api/auth";
import { DeleteButton, ExtraButton } from "../../components/FormButtons";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/TextElem/Title/TitleElem";
import "./DeleteAccount.scss";

const FOCUSABLE_SELECTOR =
  'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

type DeleteAccountModalProps = {
  onClose: () => void;
  onDeleted: () => void;
};

export const DeleteAccountModal = ({
  onClose,
  onDeleted,
}: DeleteAccountModalProps) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isSubmittingRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousActiveElement = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    inputRef.current?.focus();
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!isSubmittingRef.current) onCloseRef.current();
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousActiveElement?.focus();
    };
  }, []);

  const handleClose = () => {
    if (!isSubmittingRef.current) onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!password) {
      setError("Введите текущий пароль");
      inputRef.current?.focus();
      return;
    }

    setError(null);
    setIsSubmitting(true);
    isSubmittingRef.current = true;

    try {
      await deleteAccount(password);
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      onDeleted();
    } catch (deleteError) {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      setError(getDeleteAccountErrorMessage(deleteError));
    }
  };

  return createPortal(
    <div className="delete-account-modal">
      <div
        className="delete-account-modal__overlay"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        className="delete-account-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-label="Удаление аккаунта"
      >
        <div className="delete-account-modal__header">
          <TitleElem level={2} className="delete-account-modal__title">
            Удаление аккаунта
          </TitleElem>

          <button
            type="button"
            className="delete-account-modal__close"
            onClick={handleClose}
            aria-label="Закрыть"
            disabled={isSubmitting}
          >
            <RiCloseLine size={24} aria-hidden="true" />
          </button>
        </div>

        <DescriptionElem className="delete-account-modal__text">
          Для удаления аккаунта введите пароль.
        </DescriptionElem>

        <form onSubmit={handleSubmit} noValidate>
          <div className="delete-account-modal__field">
            <div className="delete-account-modal__input-wrap">
              <input
                ref={inputRef}
                id="delete-account-password"
                type={isPasswordVisible ? "text" : "password"}
                className="delete-account-modal__input"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (error) setError(null);
                }}
                autoComplete="current-password"
                aria-label="Текущий пароль"
                aria-invalid={!!error}
                aria-describedby={
                  error ? "delete-account-password-error" : undefined
                }
                disabled={isSubmitting}
              />

              <button
                type="button"
                className="delete-account-modal__password-toggle"
                onClick={() => setIsPasswordVisible((prev) => !prev)}
                aria-label={
                  isPasswordVisible ? "Скрыть пароль" : "Показать пароль"
                }
                aria-pressed={isPasswordVisible}
                disabled={isSubmitting}
              >
                {isPasswordVisible ? (
                  <RiEyeOffLine size={20} aria-hidden="true" />
                ) : (
                  <RiEyeLine size={20} aria-hidden="true" />
                )}
              </button>
            </div>

            {error && (
              <span
                id="delete-account-password-error"
                className="delete-account-modal__error"
                role="alert"
              >
                {error}
              </span>
            )}
          </div>

          <div className="delete-account-modal__actions">
            <ExtraButton onClick={handleClose} disabled={isSubmitting}>
              Отмена
            </ExtraButton>

            <DeleteButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Удаляем..." : "Удалить аккаунт"}
            </DeleteButton>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};
