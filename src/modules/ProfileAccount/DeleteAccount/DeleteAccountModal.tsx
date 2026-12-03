import { useRef, useState, type SubmitEvent } from "react";
import { RiCloseLine, RiEyeLine, RiEyeOffLine } from "react-icons/ri";

import type { DeleteAccountModalProps } from "./types";
import { deleteAccount, getDeleteAccountErrorMessage } from "../../../api/auth";
import { DeleteButton, ExtraButton } from "../../../components/ui/FormButtons";
import { Modal } from "../../../components/ui/Modal/Modal";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/ui/TextElem/Title/TitleElem";
import "./DeleteAccount.scss";

export const DeleteAccountModal = ({
  onClose,
  onDeleted,
}: DeleteAccountModalProps) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!password) {
      setError("Введите текущий пароль");
      inputRef.current?.focus();
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await deleteAccount(password);
      setIsSubmitting(false);
      onDeleted();
    } catch (deleteError) {
      setIsSubmitting(false);
      setError(getDeleteAccountErrorMessage(deleteError));
    }
  };

  return (
    <Modal
      onClose={onClose}
      rootClassName="delete-account-modal"
      overlayClassName="delete-account-modal__overlay"
      dialogClassName="delete-account-modal__panel"
      label="Удаление аккаунта"
      overlayLabel="Закрыть окно удаления аккаунта"
      canClose={!isSubmitting}
      initialFocusRef={inputRef}
    >
      <div className="delete-account-modal__header">
        <TitleElem level={2} className="delete-account-modal__title">
          Удаление аккаунта
        </TitleElem>

        <button
          type="button"
          className="delete-account-modal__close"
          onClick={onClose}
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
          <ExtraButton onClick={onClose} disabled={isSubmitting}>
            Отмена
          </ExtraButton>

          <DeleteButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Удаляем..." : "Удалить аккаунт"}
          </DeleteButton>
        </div>
      </form>
    </Modal>
  );
};
