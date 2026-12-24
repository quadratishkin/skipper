import { useState, type SubmitEvent } from "react";

import type { DisputeDecision } from "../../../api/moderation";
import {
  ExtraButton,
  MainActiveButton,
} from "../../../components/ui/FormButtons";
import { Modal } from "../../../components/ui/Modal/Modal";
import { TextArea } from "../../../components/ui/TextArea/TextArea";
import { DISPUTE_DECISION_LABELS } from "../../../constants/disputes";
import "./AdminDisputeCloseModal.scss";

type AdminDisputeCloseModalProps = {
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (decision: DisputeDecision, comment: string) => void;
};

export const AdminDisputeCloseModal = ({
  isSubmitting,
  onClose,
  onConfirm,
}: AdminDisputeCloseModalProps) => {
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

    onConfirm(decision, normalizedComment);
  };

  return (
    <Modal
      onClose={onClose}
      rootClassName="dispute-close-modal"
      overlayClassName="dispute-close-modal__overlay"
      dialogClassName="dispute-close-modal__dialog"
      labelledBy="dispute-close-title"
      overlayLabel="Закрыть окно решения"
      canClose={!isSubmitting}
    >
      <h2 className="dispute-close-modal__title" id="dispute-close-title">
        Закрыть спор
      </h2>

      <form className="dispute-close-modal__form" onSubmit={handleSubmit}>
        <fieldset className="dispute-close-modal__decisions">
          <legend className="dispute-close-modal__label">Решение</legend>

          {(["upheld", "rejected"] as const).map((value) => (
            <label className="dispute-close-modal__option" key={value}>
              <input
                type="radio"
                name="dispute-decision"
                value={value}
                checked={decision === value}
                onChange={() => setDecision(value)}
                disabled={isSubmitting}
              />
              {DISPUTE_DECISION_LABELS[value]}
            </label>
          ))}
        </fieldset>

        <label className="dispute-close-modal__label" htmlFor="dispute-comment">
          Обоснование
        </label>
        <TextArea
          id="dispute-comment"
          value={comment}
          onChange={(value) => {
            setComment(value);
            if (error) setError(null);
          }}
          ariaLabel="Обоснование решения"
          ariaInvalid={Boolean(error)}
          ariaDescribedBy={error ? "dispute-comment-error" : undefined}
          maxLength={3000}
          placeholder="Опишите, почему принято такое решение"
        />

        {error && (
          <span
            className="dispute-close-modal__error"
            id="dispute-comment-error"
            role="alert"
          >
            {error}
          </span>
        )}

        <div className="dispute-close-modal__actions">
          <ExtraButton onClick={onClose} disabled={isSubmitting}>
            Отмена
          </ExtraButton>
          <MainActiveButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Закрываем..." : "Закрыть спор"}
          </MainActiveButton>
        </div>
      </form>
    </Modal>
  );
};
