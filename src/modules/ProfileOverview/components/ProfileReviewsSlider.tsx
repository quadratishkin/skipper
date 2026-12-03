import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { RiArrowLeftSLine, RiArrowRightSLine } from "react-icons/ri";

import type { ProfileReview } from "../../../types/review";
import { ProfileReviewCard, ReviewsHead } from "../ProfileReviews";

type ProfileReviewsSliderProps = {
  reviews: ProfileReview[];
  ratingLabel: string | null;
};

export const ProfileReviewsSlider = ({
  reviews,
  ratingLabel,
}: ProfileReviewsSliderProps) => {
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startScrollLeft: number;
  } | null>(null);

  const reviewsByNewest = [...reviews].sort(
    (first, second) =>
      new Date(second.created_at).getTime() -
      new Date(first.created_at).getTime(),
  );

  const handleSliderScroll = (direction: -1 | 1) => {
    const slider = sliderRef.current;
    if (!slider) return;

    const card = slider.querySelector<HTMLElement>(".profile-review");
    const step = card ? card.offsetWidth + 20 : slider.clientWidth * 0.8;

    slider.scrollBy({ left: step * direction, behavior: "smooth" });
  };

  const handleSliderPointerDown = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    // Свайп на тач-устройствах обрабатывает сам браузер
    if (event.pointerType !== "mouse" || event.button !== 0) return;

    // Не перехватываем клики по интерактивным элементам внутри карточки
    const target = event.target as HTMLElement;
    if (target.closest("button, a, input, textarea, select")) return;

    const slider = sliderRef.current;
    if (!slider) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: slider.scrollLeft,
    };

    slider.setPointerCapture(event.pointerId);
    slider.classList.add("profile-reviews-slider--dragging");
  };

  const handleSliderPointerMove = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const slider = sliderRef.current;
    const drag = dragRef.current;

    if (!slider || !drag || drag.pointerId !== event.pointerId) return;

    slider.scrollLeft = drag.startScrollLeft - (event.clientX - drag.startX);
  };

  const handleSliderPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const slider = sliderRef.current;
    const drag = dragRef.current;

    if (!slider || !drag || drag.pointerId !== event.pointerId) return;

    dragRef.current = null;
    slider.classList.remove("profile-reviews-slider--dragging");

    if (slider.hasPointerCapture(event.pointerId)) {
      slider.releasePointerCapture(event.pointerId);
    }
  };

  const updateScrollState = useCallback(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    const maxScrollLeft = slider.scrollWidth - slider.clientWidth;

    setCanScrollLeft(slider.scrollLeft > 1);
    setCanScrollRight(slider.scrollLeft < maxScrollLeft - 1);
  }, []);

  // Пересчитываем доступность стрелок при изменении размеров ленты
  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    updateScrollState();

    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(slider);

    const track = slider.firstElementChild;
    if (track) resizeObserver.observe(track);

    return () => resizeObserver.disconnect();
  }, [updateScrollState, reviews.length]);

  if (reviews.length === 0) return null;

  return (
    <section
      className="profile-reviews-section profile-reviews-section--slider"
      aria-label="Отзывы — горизонтальная лента с прокруткой"
    >
      <ReviewsHead ratingLabel={ratingLabel}>
        <div className="profile-reviews-scroll-controls">
          <button
            type="button"
            className="profile-reviews-scroll-controls__btn"
            onClick={() => handleSliderScroll(-1)}
            disabled={!canScrollLeft}
            title="Предыдущие отзывы"
            aria-label="Предыдущие отзывы"
          >
            <RiArrowLeftSLine size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="profile-reviews-scroll-controls__btn"
            onClick={() => handleSliderScroll(1)}
            disabled={!canScrollRight}
            title="Следующие отзывы"
            aria-label="Следующие отзывы"
          >
            <RiArrowRightSLine size={20} aria-hidden="true" />
          </button>
        </div>
      </ReviewsHead>

      <div
        className="profile-reviews-slider"
        ref={sliderRef}
        role="region"
        aria-label="Лента отзывов"
        tabIndex={0}
        onPointerDown={handleSliderPointerDown}
        onPointerMove={handleSliderPointerMove}
        onPointerUp={handleSliderPointerEnd}
        onPointerCancel={handleSliderPointerEnd}
        onLostPointerCapture={handleSliderPointerEnd}
        onScroll={updateScrollState}
      >
        <div className="profile-reviews-slider__track">
          {reviewsByNewest.map((review) => (
            <ProfileReviewCard key={review.id} review={review} />
          ))}
        </div>
      </div>
    </section>
  );
};
