import { useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import {
  ExtraButton,
  MainActiveButton,
} from "../../../../components/ui/FormButtons";
import { Modal } from "../../../../components/ui/Modal/Modal";
import { TextArea } from "../../../../components/ui/TextArea/TextArea";
import { REPORT_REASON_MAX_LENGTH } from "../../../../constants/values";
import "./ReportModal.scss";

type ReportModalProps = {
  isSubmitting: boolean;
  title?: string;
  description?: string;
  reasonLabel?: string;
  placeholder?: string;
  submitLabel?: string;
  pendingLabel?: string;
  errorMessage?: string;
  onClose: () => void;
  onSubmit: (reason: string) => void;
};

export const ReportModal = ({
  isSubmitting,
  title = "Оставить жалобу",
  description,
  reasonLabel = "Причина жалобы",
  placeholder = "Опишите, что именно нарушает правила",
  submitLabel = "Отправить жалобу",
  pendingLabel = "Отправка...",
  errorMessage = "Укажите причину жалобы",
  onClose,
  onSubmit,
}: ReportModalProps) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedReason = reason.trim();

    if (!normalizedReason) {
      setError(errorMessage);
      return;
    }

    onSubmit(normalizedReason);
  };

  return (
    <Modal
      onClose={onClose}
      rootClassName="report-modal"
      overlayClassName="report-modal__overlay"
      dialogClassName="report-modal__dialog"
      labelledBy="report-modal-title"
      overlayLabel="Закрыть окно жалобы"
      canClose={!isSubmitting}
    >
      <div className="report-modal__head">
        <h2 className="report-modal__title" id="report-modal-title">
          {title}
        </h2>

        <button
          type="button"
          className="report-modal__close"
          onClick={onClose}
          aria-label="Закрыть"
          disabled={isSubmitting}
        >
          <RiCloseLine size={22} aria-hidden="true" />
        </button>
      </div>

      {description && (
        <p className="report-modal__description">{description}</p>
      )}

      <form className="report-modal__form" onSubmit={handleSubmit}>
        <label className="report-modal__label" htmlFor="report-reason">
          {reasonLabel}
        </label>

        <TextArea
          id="report-reason"
          className="report-modal__textarea"
          value={reason}
          onChange={(value) => {
            setReason(value);
            if (error) setError(null);
          }}
          ariaLabel={reasonLabel}
          ariaInvalid={Boolean(error)}
          ariaDescribedBy={error ? "report-reason-error" : undefined}
          maxLength={REPORT_REASON_MAX_LENGTH}
          placeholder={placeholder}
        />

        {error && (
          <span
            className="report-modal__error"
            id="report-reason-error"
            role="alert"
          >
            {error}
          </span>
        )}

        <div className="report-modal__actions">
          <ExtraButton onClick={onClose} disabled={isSubmitting}>
            Отмена
          </ExtraButton>

          <MainActiveButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? pendingLabel : submitLabel}
          </MainActiveButton>
        </div>
      </form>
    </Modal>
  );
};
