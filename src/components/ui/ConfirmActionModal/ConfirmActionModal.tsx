import { useId, useRef, useState, type SubmitEvent } from "react";

import { ConfirmDialog } from "../ConfirmDialog/ConfirmDialog";
import { DeleteButton, ExtraButton } from "../FormButtons";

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
  const formId = useId();
  const inputId = useId();
  const isConfirmed = normalizeValue(value) === normalizeValue(confirmText);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isConfirmed || isSubmitting) return;

    onConfirm();
  };

  return (
    <ConfirmDialog
      title={title}
      description={description}
      isSubmitting={isSubmitting}
      isWide
      initialFocusRef={inputRef}
      onClose={onClose}
      footer={
        <>
          <ExtraButton onClick={onClose} disabled={isSubmitting}>
            Отмена
          </ExtraButton>

          <DeleteButton
            type="submit"
            form={formId}
            disabled={!isConfirmed || isSubmitting}
          >
            {isSubmitting ? pendingLabel : submitLabel}
          </DeleteButton>
        </>
      }
    >
      <p className="confirm-dialog__prompt">
        Для подтверждения введите:{" "}
        <strong className="confirm-dialog__value">{confirmText}</strong>
      </p>

      <form
        id={formId}
        className="confirm-dialog__form"
        onSubmit={handleSubmit}
      >
        <input
          ref={inputRef}
          id={inputId}
          className="confirm-dialog__input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={confirmText}
          aria-label={inputLabel}
          autoComplete="off"
          disabled={isSubmitting}
          onPaste={(event) => event.preventDefault()}
          onDrop={(event) => event.preventDefault()}
        />
      </form>
    </ConfirmDialog>
  );
};
