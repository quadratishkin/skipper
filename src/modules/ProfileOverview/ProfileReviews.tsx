import { useLayoutEffect, useRef, useState } from "react";
import { RiStarFill } from "react-icons/ri";

import type { ProfileReviewCardProps, ReviewsHeadProps } from "./types";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { formatDate, formatPersonName } from "../../utils/formatters";
import "./ProfileReviews.scss";

export const ProfileReviewCard = ({ review }: ProfileReviewCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLongReview, setIsLongReview] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);
  const authorName = formatPersonName(
    review.author.name,
    review.author.last_name,
  );

  useLayoutEffect(() => {
    if (isExpanded) return;

    const textElement = textRef.current?.querySelector<HTMLElement>(
      ".profile-review__text",
    );

    if (!textElement) return;

    const measureLineCount = () => {
      const lineHeight = Number.parseFloat(
        window.getComputedStyle(textElement).lineHeight,
      );

      if (!lineHeight) return;

      setIsLongReview(textElement.scrollHeight > lineHeight * 4 + 1);
    };

    measureLineCount();

    const resizeObserver = new ResizeObserver(measureLineCount);

    resizeObserver.observe(textElement);

    return () => resizeObserver.disconnect();
  }, [review.text, isExpanded]);

  return (
    <article className="profile-review">
      <div className="profile-review__head">
        <div
          className="profile-review__rating"
          role="img"
          aria-label={`Оценка ${review.rating} из 5`}
        >
          {Array.from({ length: 5 }, (_, index) => (
            <RiStarFill
              key={index}
              size={16}
              aria-hidden="true"
              className={`profile-review__star${
                index < Math.round(review.rating)
                  ? " profile-review__star--filled"
                  : ""
              }`}
            />
          ))}
        </div>

        <span className="profile-review__score">
          {review.rating.toFixed(1)}
        </span>
      </div>

      <div ref={textRef} className="profile-review__text-wrap">
        <DescriptionElem
          className={`profile-review__text${
            isLongReview && !isExpanded ? " profile-review__text--clamped" : ""
          }`}
        >
          {review.text}
        </DescriptionElem>

        {isLongReview && (
          <button
            type="button"
            className="profile-review__more"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded((prev) => !prev)}
          >
            {isExpanded ? "Свернуть" : "Ещё"}
          </button>
        )}
      </div>

      <div className="profile-review__footer">
        <span className="profile-review__author">{authorName}</span>

        <span className="profile-review__date">
          {formatDate(review.created_at)}
        </span>
      </div>
    </article>
  );
};

export const ReviewsHead = ({ ratingLabel, children }: ReviewsHeadProps) => (
  <div className="profile-reviews-head">
    <TitleElem level={2} className="profile-reviews-head__title">
      Отзывы
    </TitleElem>

    <div className="profile-reviews-head__actions">
      {ratingLabel && (
        <div className="profile-reviews-head__summary">
          <RiStarFill size={14} aria-hidden="true" />
          <span>Оценка {ratingLabel} из 5</span>
        </div>
      )}

      {children}
    </div>
  </div>
);
