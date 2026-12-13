import { useId, type ReactNode, type RefObject } from "react";
import { RiCloseLine } from "react-icons/ri";

import { Modal } from "../Modal/Modal";
import "./ConfirmDialog.scss";

type ConfirmDialogProps = {
  title: string;
  description?: string;
  isSubmitting?: boolean;
  isWide?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
  children?: ReactNode;
  footer: ReactNode;
};

export const ConfirmDialog = ({
  title,
  description,
  isSubmitting = false,
  isWide = false,
  initialFocusRef,
  onClose,
  children,
  footer,
}: ConfirmDialogProps) => {
  const titleId = useId();
  const rootClassName = `confirm-dialog${
    isWide ? " confirm-dialog--wide" : ""
  }`;

  return (
    <Modal
      onClose={onClose}
      rootClassName={rootClassName}
      overlayClassName="confirm-dialog__overlay"
      dialogClassName="confirm-dialog__dialog"
      labelledBy={titleId}
      overlayLabel="Закрыть окно подтверждения"
      canClose={!isSubmitting}
      initialFocusRef={initialFocusRef}
    >
      <div className="confirm-dialog__head">
        <h2 className="confirm-dialog__title" id={titleId}>
          {title}
        </h2>

        <button
          type="button"
          className="confirm-dialog__close"
          onClick={onClose}
          aria-label="Закрыть"
          disabled={isSubmitting}
        >
          <RiCloseLine size={22} aria-hidden="true" />
        </button>
      </div>

      {description && (
        <p className="confirm-dialog__description">{description}</p>
      )}

      {children}

      <div className="confirm-dialog__actions">{footer}</div>
    </Modal>
  );
};
