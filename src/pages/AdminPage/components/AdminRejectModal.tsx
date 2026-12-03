import { useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import {
  ExtraButton,
  MainActiveButton,
} from "../../../components/ui/FormButtons";
import { TextArea } from "../../../components/ui/TextArea/TextArea";
import { ADMIN_COMMENT_MAX_LENGTH } from "../../../constants/values";

type AdminRejectModalProps = {
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (comment: string) => void;
};

export const AdminRejectModal = ({
  isSubmitting,
  onClose,
  onConfirm,
}: AdminRejectModalProps) => {
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedComment = comment.trim();

    if (!normalizedComment) {
      setError("Укажите комментарий к отказу");
      return;
    }

    onConfirm(normalizedComment);
  };

  return (
    <div className="admin-reject">
      <button
        type="button"
        className="admin-reject__overlay"
        onClick={onClose}
        aria-label="Закрыть окно отказа"
        disabled={isSubmitting}
      />

      <div
        className="admin-reject__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-reject-title"
      >
        <div className="admin-reject__head">
          <h2 className="admin-reject__title" id="admin-reject-title">
            Отклонить заявку
          </h2>

          <button
            type="button"
            className="admin-reject__close"
            onClick={onClose}
            aria-label="Закрыть"
            disabled={isSubmitting}
          >
            <RiCloseLine size={22} aria-hidden="true" />
          </button>
        </div>

        <form className="admin-reject__form" onSubmit={handleSubmit}>
          <label className="admin-reject__label" htmlFor="admin-reject-comment">
            Комментарий к отказу
          </label>

          <TextArea
            id="admin-reject-comment"
            className="admin-reject__textarea"
            value={comment}
            onChange={(value) => {
              setComment(value);
              if (error) setError(null);
            }}
            ariaLabel="Комментарий к отказу"
            ariaInvalid={Boolean(error)}
            ariaDescribedBy={error ? "admin-reject-comment-error" : undefined}
            maxLength={ADMIN_COMMENT_MAX_LENGTH}
            placeholder="Объясните, что нужно исправить в заявке"
          />

          <span className="admin-reject__hint">
            Комментарий обязателен и будет показан автору заявки.
          </span>

          {error && (
            <span
              className="admin-reject__error"
              id="admin-reject-comment-error"
              role="alert"
            >
              {error}
            </span>
          )}

          <div className="admin-reject__actions">
            <ExtraButton onClick={onClose} disabled={isSubmitting}>
              Не отклонять
            </ExtraButton>

            <MainActiveButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Отклонение..." : "Отклонить заявку"}
            </MainActiveButton>
          </div>
        </form>
      </div>
    </div>
  );
};
