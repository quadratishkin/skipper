import { ConfirmDialog } from "../ConfirmDialog/ConfirmDialog";
import { DeleteButton, ExtraButton, MainActiveButton } from "../FormButtons";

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
}: ConfirmModalProps) => (
  <ConfirmDialog
    title={title}
    description={description}
    isSubmitting={isSubmitting}
    onClose={onClose}
    footer={
      <>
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
      </>
    }
  />
);
