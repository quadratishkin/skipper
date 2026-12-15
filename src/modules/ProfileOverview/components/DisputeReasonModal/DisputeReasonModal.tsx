import { useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import {
  ExtraButton,
  MainActiveButton,
} from "../../../../components/ui/FormButtons";
import { Modal } from "../../../../components/ui/Modal/Modal";
import { TextArea } from "../../../../components/ui/TextArea/TextArea";
import { DISPUTE_REASON_MAX_LENGTH } from "../../../../constants/values";
import "./DisputeReasonModal.scss";

type DisputeReasonModalProps = {
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
};

export const DisputeReasonModal = ({
  isSubmitting,
  onClose,
  onSubmit,
}: DisputeReasonModalProps) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedReason = reason.trim();

    if (!normalizedReason) {
      setError("Опишите, что не так с отзывом");
      return;
    }

    onSubmit(normalizedReason);
  };

  return (
    <Modal
      onClose={onClose}
      rootClassName="dispute-reason-modal"
      overlayClassName="dispute-reason-modal__overlay"
      dialogClassName="dispute-reason-modal__dialog"
      labelledBy="dispute-reason-title"
      overlayLabel="Закрыть окно спора"
      canClose={!isSubmitting}
    >
      <div className="dispute-reason-modal__head">
        <h2 className="dispute-reason-modal__title" id="dispute-reason-title">
          Оспорить отзыв
        </h2>

        <button
          type="button"
          className="dispute-reason-modal__close"
          onClick={onClose}
          aria-label="Закрыть"
          disabled={isSubmitting}
        >
          <RiCloseLine size={22} aria-hidden="true" />
        </button>
      </div>

      <p className="dispute-reason-modal__description">
        Если отзыв оставлен некорректно, опишите, что именно не так.
        Администратор проверит отзыв и примет решение.
      </p>

      <form className="dispute-reason-modal__form" onSubmit={handleSubmit}>
        <label className="dispute-reason-modal__label" htmlFor="dispute-reason">
          Что не так с отзывом
        </label>

        <TextArea
          id="dispute-reason"
          className="dispute-reason-modal__textarea"
          value={reason}
          onChange={(value) => {
            setReason(value);
            if (error) setError(null);
          }}
          ariaLabel="Что не так с отзывом"
          ariaInvalid={Boolean(error)}
          ariaDescribedBy={error ? "dispute-reason-error" : undefined}
          maxLength={DISPUTE_REASON_MAX_LENGTH}
          placeholder="Например: недостоверные факты, нарушение правил или несправедливая оценка."
        />

        {error && (
          <span
            className="dispute-reason-modal__error"
            id="dispute-reason-error"
            role="alert"
          >
            {error}
          </span>
        )}

        <div className="dispute-reason-modal__actions">
          <ExtraButton onClick={onClose} disabled={isSubmitting}>
            Отмена
          </ExtraButton>

          <MainActiveButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Открытие..." : "Открыть спор"}
          </MainActiveButton>
        </div>
      </form>
    </Modal>
  );
};
