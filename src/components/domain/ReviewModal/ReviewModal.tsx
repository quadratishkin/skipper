import { useState, type SubmitEvent } from "react";
import { RiCloseLine, RiStarFill } from "react-icons/ri";

import { REVIEW_TEXT_MAX_LENGTH } from "../../../constants/values";
import { MainActiveButton } from "../../ui/FormButtons";
import { Modal } from "../../ui/Modal/Modal";
import { TextArea } from "../../ui/TextArea/TextArea";
import "./ReviewModal.scss";

type ReviewModalProps = {
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (rating: number, text: string) => void;
  initialRating?: number;
  initialText?: string;
  title?: string;
  description?: string;
  submitLabel?: string;
  submittingLabel?: string;
};

const RATINGS = [1, 2, 3, 4, 5];

export const ReviewModal = ({
  isSubmitting,
  onClose,
  onSubmit,
  initialRating = 0,
  initialText = "",
  title = "Отзыв",
  description = "Опишите работу с ментором",
  submitLabel = "Оставить отзыв",
  submittingLabel = "Отправка...",
}: ReviewModalProps) => {
  const [rating, setRating] = useState(initialRating);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [text, setText] = useState(initialText);
  const visibleRating = hoveredRating || rating;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (rating === 0 || isSubmitting) return;

    onSubmit(rating, text.trim());
  };

  return (
    <Modal
      onClose={onClose}
      rootClassName="review-modal"
      overlayClassName="review-modal__overlay"
      dialogClassName="review-modal__dialog"
      labelledBy="review-modal-title"
      overlayLabel="Закрыть окно отзыва"
      canClose={!isSubmitting}
    >
      <button
        type="button"
        className="review-modal__close"
        onClick={onClose}
        aria-label="Закрыть"
        disabled={isSubmitting}
      >
        <RiCloseLine size={22} aria-hidden="true" />
      </button>

      <h2 className="review-modal__title" id="review-modal-title">
        {title}
      </h2>

      <p className="review-modal__description">{description}</p>

      <form className="review-modal__form" onSubmit={handleSubmit}>
        <TextArea
          id="review-text"
          className="review-modal__textarea"
          value={text}
          onChange={setText}
          maxLength={REVIEW_TEXT_MAX_LENGTH}
          placeholder="Комментарий..."
          ariaLabel="Комментарий к отзыву"
        />

        <div
          className="review-modal__rating"
          role="radiogroup"
          aria-label="Оценка работы с ментором"
          onMouseLeave={() => setHoveredRating(0)}
        >
          {RATINGS.map((value) => (
            <button
              key={value}
              type="button"
              className={`review-modal__star${
                value <= visibleRating ? " review-modal__star--active" : ""
              }`}
              onMouseEnter={() => setHoveredRating(value)}
              onFocus={() => setHoveredRating(value)}
              onBlur={() => setHoveredRating(0)}
              onClick={() => setRating(value)}
              role="radio"
              aria-checked={rating === value}
              aria-label={`Оценка ${value} из 5`}
              disabled={isSubmitting}
            >
              <RiStarFill size={42} aria-hidden="true" />
            </button>
          ))}
        </div>

        <MainActiveButton
          type="submit"
          className="review-modal__submit"
          disabled={rating === 0 || isSubmitting}
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </MainActiveButton>
      </form>
    </Modal>
  );
};
