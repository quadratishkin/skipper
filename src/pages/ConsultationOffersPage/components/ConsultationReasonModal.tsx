import { useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import {
  ExtraButton,
  MainActiveButton,
} from "../../../components/ui/FormButtons";
import { TextArea } from "../../../components/ui/TextArea/TextArea";
import { CONSULTATION_REASON_MAX_LENGTH } from "../../../constants/values";

type ConsultationReasonMode = "cancel" | "dispute";

type ConsultationReasonModalProps = {
  mode: ConsultationReasonMode;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
};

const MODAL_COPY: Record<
  ConsultationReasonMode,
  {
    title: string;
    label: string;
    placeholder: string;
    textareaLabel: string;
    submitLabel: string;
    pendingLabel: string;
    errorLabel: string;
  }
> = {
  cancel: {
    title: "Отмена консультации",
    label: "Причина отмены",
    placeholder: "Коротко опишите причину",
    textareaLabel: "Причина отмены консультации",
    submitLabel: "Отменить консультацию",
    pendingLabel: "Отмена...",
    errorLabel: "Укажите причину отмены",
  },
  dispute: {
    title: "Оспорить консультацию",
    label: "Причина возражения",
    placeholder: "Почему вы не согласны с проведением?",
    textareaLabel: "Причина возражения",
    submitLabel: "Оспорить консультацию",
    pendingLabel: "Отправка...",
    errorLabel: "Укажите причину возражения",
  },
};

export const ConsultationReasonModal = ({
  mode,
  isSubmitting,
  onClose,
  onConfirm,
}: ConsultationReasonModalProps) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const copy = MODAL_COPY[mode];

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedReason = reason.trim();

    if (!normalizedReason) {
      setError(copy.errorLabel);
      return;
    }

    onConfirm(normalizedReason);
  };

  return (
    <div className="consultation-reason">
      <button
        type="button"
        className="consultation-reason__overlay"
        onClick={onClose}
        aria-label="Закрыть окно"
      />

      <div
        className="consultation-reason__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="consultation-reason-title"
      >
        <div className="consultation-reason__head">
          <h2
            className="consultation-reason__title"
            id="consultation-reason-title"
          >
            {copy.title}
          </h2>

          <button
            type="button"
            className="consultation-reason__close"
            onClick={onClose}
            aria-label="Закрыть"
          >
            <RiCloseLine size={22} aria-hidden="true" />
          </button>
        </div>

        <form className="consultation-reason__form" onSubmit={handleSubmit}>
          <label
            className="consultation-reason__label"
            htmlFor="consultation-reason-text"
          >
            {copy.label}
          </label>

          <TextArea
            id="consultation-reason-text"
            className="consultation-reason__textarea"
            value={reason}
            onChange={(value) => {
              setReason(value);
              if (error) setError(null);
            }}
            ariaLabel={copy.textareaLabel}
            ariaInvalid={Boolean(error)}
            ariaDescribedBy={error ? "consultation-reason-error" : undefined}
            maxLength={CONSULTATION_REASON_MAX_LENGTH}
            placeholder={copy.placeholder}
          />

          {error && (
            <span
              className="consultation-reason__error"
              id="consultation-reason-error"
              role="alert"
            >
              {error}
            </span>
          )}

          <div className="consultation-reason__actions">
            <ExtraButton onClick={onClose} disabled={isSubmitting}>
              Не {mode === "cancel" ? "отменять" : "оспаривать"}
            </ExtraButton>

            <MainActiveButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? copy.pendingLabel : copy.submitLabel}
            </MainActiveButton>
          </div>
        </form>
      </div>
    </div>
  );
};
