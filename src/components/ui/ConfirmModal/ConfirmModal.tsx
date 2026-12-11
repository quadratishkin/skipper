import { useId } from "react";
import { RiCloseLine } from "react-icons/ri";

import { DeleteButton, ExtraButton, MainActiveButton } from "../FormButtons";
import { Modal } from "../Modal/Modal";
import "./ConfirmModal.scss";

type ConfirmModalProps = {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  pendingLabel?: string;
  tone?: "danger" | "primary";
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export const ConfirmModal = ({
  title,
  description,
  confirmLabel = "Подтвердить",
  cancelLabel = "Отмена",
  pendingLabel = "Подождите...",
  tone = "danger",
  isSubmitting = false,
  onClose,
  onConfirm,
}: ConfirmModalProps) => {
  const titleId = useId();

  return (
    <Modal
      onClose={onClose}
      rootClassName="confirm-modal"
      overlayClassName="confirm-modal__overlay"
      dialogClassName="confirm-modal__dialog"
      labelledBy={titleId}
      overlayLabel="Закрыть окно подтверждения"
      canClose={!isSubmitting}
    >
      <div className="confirm-modal__head">
        <h2 className="confirm-modal__title" id={titleId}>
          {title}
        </h2>

        <button
          type="button"
          className="confirm-modal__close"
          onClick={onClose}
          aria-label="Закрыть"
          disabled={isSubmitting}
        >
          <RiCloseLine size={22} aria-hidden="true" />
        </button>
      </div>

      {description && (
        <p className="confirm-modal__description">{description}</p>
      )}

      <div className="confirm-modal__actions">
        <ExtraButton onClick={onClose} disabled={isSubmitting}>
          {cancelLabel}
        </ExtraButton>

        {tone === "danger" ? (
          <DeleteButton
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? pendingLabel : confirmLabel}
          </DeleteButton>
        ) : (
          <MainActiveButton
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? pendingLabel : confirmLabel}
          </MainActiveButton>
        )}
      </div>
    </Modal>
  );
};
