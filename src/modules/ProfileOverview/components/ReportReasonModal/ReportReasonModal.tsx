import { useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import {
  ExtraButton,
  MainActiveButton,
} from "../../../../components/ui/FormButtons";
import { Modal } from "../../../../components/ui/Modal/Modal";
import { TextArea } from "../../../../components/ui/TextArea/TextArea";
import { REVIEW_REPORT_REASON_MAX_LENGTH } from "../../../../constants/values";
import "./ReportReasonModal.scss";

type ReportReasonModalProps = {
  isSubmitting: boolean;
  title?: string;
  placeholder?: string;
  onClose: () => void;
  onSubmit: (reason: string) => void;
};

export const ReportReasonModal = ({
  isSubmitting,
  title = "Пожаловаться на отзыв",
  placeholder = "Например: нецензурная брань, оскорбления или недостоверная информация.",
  onClose,
  onSubmit,
}: ReportReasonModalProps) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedReason = reason.trim();

    if (!normalizedReason) {
      setError("Укажите причину жалобы");
      return;
    }

    onSubmit(normalizedReason);
  };

  return (
    <Modal
      onClose={onClose}
      rootClassName="report-reason-modal"
      overlayClassName="report-reason-modal__overlay"
      dialogClassName="report-reason-modal__dialog"
      labelledBy="report-reason-title"
      overlayLabel="Закрыть окно жалобы"
      canClose={!isSubmitting}
    >
      <div className="report-reason-modal__head">
        <h2 className="report-reason-modal__title" id="report-reason-title">
          {title}
        </h2>

        <button
          type="button"
          className="report-reason-modal__close"
          onClick={onClose}
          aria-label="Закрыть"
          disabled={isSubmitting}
        >
          <RiCloseLine size={22} aria-hidden="true" />
        </button>
      </div>

      <form className="report-reason-modal__form" onSubmit={handleSubmit}>
        <label
          className="report-reason-modal__label"
          htmlFor="report-reason-field"
        >
          Причина жалобы
        </label>

        <TextArea
          id="report-reason-field"
          className="report-reason-modal__textarea"
          value={reason}
          onChange={(value) => {
            setReason(value);
            if (error) setError(null);
          }}
          ariaLabel="Причина жалобы"
          ariaInvalid={Boolean(error)}
          ariaDescribedBy={error ? "report-reason-error" : undefined}
          maxLength={REVIEW_REPORT_REASON_MAX_LENGTH}
          placeholder={placeholder}
        />

        {error && (
          <span
            className="report-reason-modal__error"
            id="report-reason-error"
            role="alert"
          >
            {error}
          </span>
        )}

        <div className="report-reason-modal__actions">
          <ExtraButton onClick={onClose} disabled={isSubmitting}>
            Отмена
          </ExtraButton>

          <MainActiveButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Отправка..." : "Отправить жалобу"}
          </MainActiveButton>
        </div>
      </form>
    </Modal>
  );
};
