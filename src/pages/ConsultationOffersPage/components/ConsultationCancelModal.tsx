import { useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import {
  ExtraButton,
  MainActiveButton,
} from "../../../components/ui/FormButtons";
import { TextArea } from "../../../components/ui/TextArea/TextArea";

type ConsultationCancelModalProps = {
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
};

export const ConsultationCancelModal = ({
  isSubmitting,
  onClose,
  onConfirm,
}: ConsultationCancelModalProps) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedReason = reason.trim();

    if (!normalizedReason) {
      setError("Укажите причину отмены");
      return;
    }

    onConfirm(normalizedReason);
  };

  return (
    <div className="consultation-cancel">
      <button
        type="button"
        className="consultation-cancel__overlay"
        onClick={onClose}
        aria-label="Закрыть окно отмены"
      />

      <div
        className="consultation-cancel__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="consultation-cancel-title"
      >
        <div className="consultation-cancel__head">
          <h2
            className="consultation-cancel__title"
            id="consultation-cancel-title"
          >
            Отмена консультации
          </h2>

          <button
            type="button"
            className="consultation-cancel__close"
            onClick={onClose}
            aria-label="Закрыть"
          >
            <RiCloseLine size={22} aria-hidden="true" />
          </button>
        </div>

        <form className="consultation-cancel__form" onSubmit={handleSubmit}>
          <label
            className="consultation-cancel__label"
            htmlFor="consultation-cancel-reason"
          >
            Причина отмены
          </label>

          <TextArea
            id="consultation-cancel-reason"
            className="consultation-cancel__textarea"
            value={reason}
            onChange={(value) => {
              setReason(value);
              if (error) setError(null);
            }}
            ariaLabel="Причина отмены консультации"
            ariaInvalid={Boolean(error)}
            ariaDescribedBy={
              error ? "consultation-cancel-reason-error" : undefined
            }
            maxLength={1000}
            placeholder="Коротко опишите причину"
          />

          {error && (
            <span
              className="consultation-cancel__error"
              id="consultation-cancel-reason-error"
              role="alert"
            >
              {error}
            </span>
          )}

          <div className="consultation-cancel__actions">
            <ExtraButton onClick={onClose} disabled={isSubmitting}>
              Не отменять
            </ExtraButton>

            <MainActiveButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Отмена..." : "Отменить консультацию"}
            </MainActiveButton>
          </div>
        </form>
      </div>
    </div>
  );
};
