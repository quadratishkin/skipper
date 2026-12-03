import { useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import { REPORT_REASON_MAX_LENGTH } from "../../../constants/values";
import { ExtraButton, MainActiveButton } from "../FormButtons";
import { TextArea } from "../TextArea/TextArea";
import "./ReportModal.scss";

type ReportModalProps = {
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
};

export const ReportModal = ({
  isSubmitting,
  onClose,
  onSubmit,
}: ReportModalProps) => {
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
    <div className="report-modal">
      <button
        type="button"
        className="report-modal__overlay"
        onClick={onClose}
        aria-label="Закрыть окно жалобы"
        disabled={isSubmitting}
      />

      <div
        className="report-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
      >
        <div className="report-modal__head">
          <h2 className="report-modal__title" id="report-modal-title">
            Оставить жалобу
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

        <form className="report-modal__form" onSubmit={handleSubmit}>
          <label className="report-modal__label" htmlFor="report-reason">
            Причина жалобы
          </label>

          <TextArea
            id="report-reason"
            className="report-modal__textarea"
            value={reason}
            onChange={(value) => {
              setReason(value);
              if (error) setError(null);
            }}
            ariaLabel="Причина жалобы"
            ariaInvalid={Boolean(error)}
            ariaDescribedBy={error ? "report-reason-error" : undefined}
            maxLength={REPORT_REASON_MAX_LENGTH}
            placeholder="Опишите, что именно нарушает правила"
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
              {isSubmitting ? "Отправка..." : "Отправить жалобу"}
            </MainActiveButton>
          </div>
        </form>
      </div>
    </div>
  );
};
