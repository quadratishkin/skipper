import { useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import {
  ExtraButton,
  MainActiveButton,
} from "../../../../components/ui/FormButtons";
import { Modal } from "../../../../components/ui/Modal/Modal";
import { TextArea } from "../../../../components/ui/TextArea/TextArea";
import { REVIEW_REPORT_REASON_MAX_LENGTH } from "../../../../constants/values";
import "./ReviewReportModal.scss";

const REASON_PRESETS = [
  "Нецензурная брань",
  "Оскорбления",
  "Недостоверная информация",
  "Спам",
];

type ReviewReportModalProps = {
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
};

export const ReviewReportModal = ({
  isSubmitting,
  onClose,
  onSubmit,
}: ReviewReportModalProps) => {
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
      rootClassName="review-report-modal"
      overlayClassName="review-report-modal__overlay"
      dialogClassName="review-report-modal__dialog"
      labelledBy="review-report-title"
      overlayLabel="Закрыть окно жалобы"
      canClose={!isSubmitting}
    >
      <div className="review-report-modal__head">
        <h2 className="review-report-modal__title" id="review-report-title">
          Пожаловаться на отзыв
        </h2>

        <button
          type="button"
          className="review-report-modal__close"
          onClick={onClose}
          aria-label="Закрыть"
          disabled={isSubmitting}
        >
          <RiCloseLine size={22} aria-hidden="true" />
        </button>
      </div>

      <p className="review-report-modal__description">
        Опишите, что нарушает правила платформы. Жалобу рассмотрит
        администратор.
      </p>

      <div className="review-report-modal__presets">
        {REASON_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            className={`review-report-modal__preset${
              reason === preset ? " review-report-modal__preset--active" : ""
            }`}
            onClick={() => {
              setReason(preset);
              if (error) setError(null);
            }}
            disabled={isSubmitting}
          >
            {preset}
          </button>
        ))}
      </div>

      <form className="review-report-modal__form" onSubmit={handleSubmit}>
        <label
          className="review-report-modal__label"
          htmlFor="review-report-reason"
        >
          Причина жалобы
        </label>

        <TextArea
          id="review-report-reason"
          className="review-report-modal__textarea"
          value={reason}
          onChange={(value) => {
            setReason(value);
            if (error) setError(null);
          }}
          ariaLabel="Причина жалобы"
          ariaInvalid={Boolean(error)}
          ariaDescribedBy={error ? "review-report-error" : undefined}
          maxLength={REVIEW_REPORT_REASON_MAX_LENGTH}
          placeholder="Например: нецензурная брань, оскорбления или недостоверная информация."
        />

        {error && (
          <span
            className="review-report-modal__error"
            id="review-report-error"
            role="alert"
          >
            {error}
          </span>
        )}

        <div className="review-report-modal__actions">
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
