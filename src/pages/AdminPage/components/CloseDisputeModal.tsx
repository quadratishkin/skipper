import { useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import type { DisputeDecision } from "../../../api/disputes";
import {
  ExtraButton,
  MainActiveButton,
} from "../../../components/ui/FormButtons";
import { Modal } from "../../../components/ui/Modal/Modal";
import { TextArea } from "../../../components/ui/TextArea/TextArea";
import { ADMIN_COMMENT_MAX_LENGTH } from "../../../constants/values";
import "./CloseDisputeModal.scss";

const DECISION_OPTIONS: Array<{
  value: DisputeDecision;
  label: string;
  description: string;
}> = [
  {
    value: "upheld",
    label: "Удовлетворить спор",
    description: "Нарушение подтверждено.",
  },
  {
    value: "rejected",
    label: "Отклонить спор",
    description: "Нарушение не подтверждено.",
  },
];

type CloseDisputeModalProps = {
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (decision: DisputeDecision, comment: string) => void;
};

export const CloseDisputeModal = ({
  isSubmitting,
  onClose,
  onSubmit,
}: CloseDisputeModalProps) => {
  const [decision, setDecision] = useState<DisputeDecision>("upheld");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedComment = comment.trim();

    if (!normalizedComment) {
      setError("Укажите обоснование решения");
      return;
    }

    onSubmit(decision, normalizedComment);
  };

  return (
    <Modal
      onClose={onClose}
      rootClassName="close-dispute-modal"
      overlayClassName="close-dispute-modal__overlay"
      dialogClassName="close-dispute-modal__dialog"
      labelledBy="close-dispute-modal-title"
      overlayLabel="Закрыть окно завершения спора"
      canClose={!isSubmitting}
    >
      <div className="close-dispute-modal__head">
        <h2
          className="close-dispute-modal__title"
          id="close-dispute-modal-title"
        >
          Завершить спор
        </h2>

        <button
          type="button"
          className="close-dispute-modal__close"
          onClick={onClose}
          aria-label="Закрыть"
          disabled={isSubmitting}
        >
          <RiCloseLine size={22} aria-hidden="true" />
        </button>
      </div>

      <form className="close-dispute-modal__form" onSubmit={handleSubmit}>
        <fieldset className="close-dispute-modal__decision">
          <legend className="close-dispute-modal__label">Решение</legend>

          {DECISION_OPTIONS.map((option) => (
            <label
              className={`close-dispute-modal__option${
                decision === option.value
                  ? " close-dispute-modal__option--selected"
                  : ""
              }`}
              key={option.value}
            >
              <input
                type="radio"
                name="dispute-decision"
                value={option.value}
                checked={decision === option.value}
                onChange={() => setDecision(option.value)}
                disabled={isSubmitting}
              />

              <span className="close-dispute-modal__option-text">
                <span className="close-dispute-modal__option-label">
                  {option.label}
                </span>
                <span className="close-dispute-modal__option-hint">
                  {option.description}
                </span>
              </span>
            </label>
          ))}
        </fieldset>

        <label className="close-dispute-modal__label" htmlFor="dispute-comment">
          Обоснование
        </label>

        <TextArea
          id="dispute-comment"
          className="close-dispute-modal__textarea"
          value={comment}
          onChange={(value) => {
            setComment(value);
            if (error) setError(null);
          }}
          ariaLabel="Обоснование решения"
          ariaInvalid={Boolean(error)}
          ariaDescribedBy={error ? "dispute-comment-error" : undefined}
          maxLength={ADMIN_COMMENT_MAX_LENGTH}
          placeholder="Опишите, почему принято такое решение"
        />

        {error && (
          <span
            className="close-dispute-modal__error"
            id="dispute-comment-error"
            role="alert"
          >
            {error}
          </span>
        )}

        <p className="close-dispute-modal__note">
          После завершения спора новые сообщения в обеих переписках будут
          недоступны.
        </p>

        <div className="close-dispute-modal__actions">
          <ExtraButton onClick={onClose} disabled={isSubmitting}>
            Отмена
          </ExtraButton>

          <MainActiveButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Завершаем..." : "Завершить спор"}
          </MainActiveButton>
        </div>
      </form>
    </Modal>
  );
};
