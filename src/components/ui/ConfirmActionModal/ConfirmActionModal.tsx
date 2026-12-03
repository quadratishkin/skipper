import { useRef, useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import { DeleteButton, ExtraButton } from "../FormButtons";
import { Modal } from "../Modal/Modal";
import "./ConfirmActionModal.scss";

type ConfirmActionModalProps = {
  title: string;
  description?: string;
  confirmText: string;
  inputLabel: string;
  submitLabel?: string;
  pendingLabel?: string;
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

const normalizeValue = (value: string): string =>
  value.trim().toLocaleLowerCase("ru-RU");

export const ConfirmActionModal = ({
  title,
  description,
  confirmText,
  inputLabel,
  submitLabel = "Удалить",
  pendingLabel = "Удаление...",
  isSubmitting = false,
  onClose,
  onConfirm,
}: ConfirmActionModalProps) => {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const isConfirmed = normalizeValue(value) === normalizeValue(confirmText);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isConfirmed || isSubmitting) return;

    onConfirm();
  };

  return (
    <Modal
      onClose={onClose}
      rootClassName="confirm-action"
      overlayClassName="confirm-action__overlay"
      dialogClassName="confirm-action__dialog"
      labelledBy="confirm-action-title"
      overlayLabel="Закрыть окно подтверждения"
      canClose={!isSubmitting}
      initialFocusRef={inputRef}
    >
      <div className="confirm-action__head">
        <h2 className="confirm-action__title" id="confirm-action-title">
          {title}
        </h2>

        <button
          type="button"
          className="confirm-action__close"
          onClick={onClose}
          aria-label="Закрыть"
          disabled={isSubmitting}
        >
          <RiCloseLine size={22} aria-hidden="true" />
        </button>
      </div>

      {description && (
        <p className="confirm-action__description">{description}</p>
      )}

      <p className="confirm-action__prompt">
        Для подтверждения введите:{" "}
        <strong className="confirm-action__value">{confirmText}</strong>
      </p>

      <form className="confirm-action__form" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          id="confirm-action-input"
          className="confirm-action__input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={confirmText}
          aria-label={inputLabel}
          autoComplete="off"
          disabled={isSubmitting}
          onPaste={(event) => event.preventDefault()}
          onDrop={(event) => event.preventDefault()}
        />

        <div className="confirm-action__actions">
          <ExtraButton onClick={onClose} disabled={isSubmitting}>
            Отмена
          </ExtraButton>

          <DeleteButton type="submit" disabled={!isConfirmed || isSubmitting}>
            {isSubmitting ? pendingLabel : submitLabel}
          </DeleteButton>
        </div>
      </form>
    </Modal>
  );
};
