import { useState, type SubmitEvent } from "react";
import { RiCloseLine, RiStarFill } from "react-icons/ri";

import { MainActiveButton } from "../../../components/ui/FormButtons";
import { TextArea } from "../../../components/ui/TextArea/TextArea";
import { REVIEW_TEXT_MAX_LENGTH } from "../../../constants/values";
import "./ReviewModal.scss";

type ReviewModalProps = {
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (rating: number, text: string) => void;
};

const RATINGS = [1, 2, 3, 4, 5];

export const ReviewModal = ({
  isSubmitting,
  onClose,
  onSubmit,
}: ReviewModalProps) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [text, setText] = useState("");
  const visibleRating = hoveredRating || rating;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (rating === 0 || isSubmitting) return;

    onSubmit(rating, text.trim());
  };

  return (
    <div className="review-modal">
      <button
        type="button"
        className="review-modal__overlay"
        onClick={onClose}
        aria-label="Закрыть окно отзыва"
        disabled={isSubmitting}
      />

      <div
        className="review-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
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
          Отзыв
        </h2>

        <p className="review-modal__description">Опишите работу с ментором</p>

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
            {isSubmitting ? "Отправка..." : "Оставить отзыв"}
          </MainActiveButton>
        </form>
      </div>
    </div>
  );
};
