import { useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import {
  ExtraButton,
  MainActiveButton,
} from "../../../components/ui/FormButtons";
import { Modal } from "../../../components/ui/Modal/Modal";
import { TextArea } from "../../../components/ui/TextArea/TextArea";
import { ADMIN_COMMENT_MAX_LENGTH } from "../../../constants/values";

type AdminRejectModalProps = {
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (comment: string) => void;
  title?: string;
  commentLabel?: string;
  placeholder?: string;
  hint?: string;
  submitLabel?: string;
  pendingLabel?: string;
};

export const AdminRejectModal = ({
  isSubmitting,
  onClose,
  onConfirm,
  title = "Отклонить заявку",
  commentLabel = "Комментарий к отказу",
  placeholder = "Объясните, что нужно исправить в заявке",
  hint = "Комментарий обязателен и будет показан автору заявки.",
  submitLabel = "Отклонить заявку",
  pendingLabel = "Отклонение...",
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
    <Modal
      onClose={onClose}
      rootClassName="admin-reject"
      overlayClassName="admin-reject__overlay"
      dialogClassName="admin-reject__dialog"
      labelledBy="admin-reject-title"
      overlayLabel="Закрыть окно отказа"
      canClose={!isSubmitting}
    >
      <div className="admin-reject__head">
        <h2 className="admin-reject__title" id="admin-reject-title">
          {title}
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
          {commentLabel}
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
          placeholder={placeholder}
        />

        <span className="admin-reject__hint">{hint}</span>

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
            {isSubmitting ? pendingLabel : submitLabel}
          </MainActiveButton>
        </div>
      </form>
    </Modal>
  );
};
