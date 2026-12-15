import { useLayoutEffect, useRef, useState } from "react";
import {
  RiFlagLine,
  RiMoreFill,
  RiPencilLine,
  RiScales3Line,
  RiStarFill,
} from "react-icons/ri";
import { toast } from "sonner";

import type { ProfileReviewCardProps, ReviewsHeadProps } from "./types";
import { getApiErrorMessage } from "../../api/apiErrorMessage";
import { disputeReview } from "../../api/disputes";
import { createReviewReport, getReportErrorMessage } from "../../api/reports";
import { getUpdateReviewErrorMessage, updateReview } from "../../api/reviews";
import { ReviewModal } from "../../components/domain/ReviewModal/ReviewModal";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { useAuth } from "../../hooks/useAuth";
import { useDropdown } from "../../hooks/useDropdown";
import { formatDate, formatPersonName } from "../../utils/formatters";
import { DisputeReasonModal } from "./components/DisputeReasonModal/DisputeReasonModal";
import { ReportReasonModal } from "./components/ReportReasonModal/ReportReasonModal";
import "./ProfileReviews.scss";

export const ProfileReviewCard = ({ review }: ProfileReviewCardProps) => {
  const { user } = useAuth();
  const {
    isOpen: isMenuOpen,
    toggle: toggleMenu,
    close: closeMenu,
    rootRef: menuRef,
  } = useDropdown();
  const [reviewState, setReviewState] = useState({
    source: review,
    current: review,
  });
  const currentReview =
    reviewState.source === review ? reviewState.current : review;
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLongReview, setIsLongReview] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [isDisputeOpen, setIsDisputeOpen] = useState(false);
  const [isDisputing, setIsDisputing] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);
  const authorName = formatPersonName(
    currentReview.author.name,
    currentReview.author.last_name,
  );
  const canEditReview = user?.id === currentReview.author.id;
  const canReportReview = Boolean(user && user.id !== currentReview.author.id);
  const canDisputeReview = user?.id === currentReview.mentor_id;
  const showReportButton = canReportReview && !canDisputeReview;

  const handleEditSubmit = async (rating: number, text: string) => {
    if (isUpdating) return;

    setIsUpdating(true);

    try {
      const updated = await updateReview(currentReview.id, {
        rating,
        text: text.trim() || null,
      });

      setReviewState({ source: review, current: updated });
      setIsEditOpen(false);
      toast.success("Отзыв обновлён");
    } catch (error) {
      toast.error(getUpdateReviewErrorMessage(error));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleReportSubmit = async (reason: string) => {
    if (isReporting) return;

    setIsReporting(true);

    try {
      await createReviewReport(currentReview.id, reason);
      setIsReportOpen(false);
      toast.success("Жалоба отправлена");
    } catch (error) {
      toast.error(getReportErrorMessage(error));
    } finally {
      setIsReporting(false);
    }
  };

  const handleDisputeSubmit = async (reason: string) => {
    if (isDisputing) return;

    setIsDisputing(true);

    try {
      await disputeReview(currentReview.id, { reason });
      setIsDisputeOpen(false);
      toast.success("Спор открыт");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Не удалось открыть спор"));
    } finally {
      setIsDisputing(false);
    }
  };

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
  }, [currentReview.text, isExpanded]);

  return (
    <>
      <article className="profile-review" id={`review-${currentReview.id}`}>
        <div className="profile-review__head">
          <div
            className="profile-review__rating"
            role="img"
            aria-label={`Оценка ${currentReview.rating} из 5`}
          >
            {Array.from({ length: 5 }, (_, index) => (
              <RiStarFill
                key={index}
                size={16}
                aria-hidden="true"
                className={`profile-review__star${
                  index < Math.round(currentReview.rating)
                    ? " profile-review__star--filled"
                    : ""
                }`}
              />
            ))}
          </div>

          <div className="profile-review__actions">
            {canEditReview && (
              <button
                type="button"
                className="profile-review__edit"
                onClick={() => setIsEditOpen(true)}
                aria-label="Редактировать отзыв"
                title="Редактировать отзыв"
              >
                <RiPencilLine size={16} aria-hidden="true" />
              </button>
            )}

            {showReportButton && (
              <button
                type="button"
                className="profile-review__report"
                onClick={() => setIsReportOpen(true)}
                aria-label="Пожаловаться на отзыв"
                title="Пожаловаться на отзыв"
              >
                <RiFlagLine size={16} aria-hidden="true" />
              </button>
            )}

            {canDisputeReview && (
              <div className="profile-review__menu" ref={menuRef}>
                <button
                  type="button"
                  className="profile-review__menu-toggle"
                  onClick={toggleMenu}
                  aria-label="Действия с отзывом"
                  aria-haspopup="menu"
                  aria-expanded={isMenuOpen}
                >
                  <RiMoreFill size={18} aria-hidden="true" />
                </button>

                {isMenuOpen && (
                  <div className="profile-review__menu-list" role="menu">
                    {canReportReview && (
                      <button
                        type="button"
                        role="menuitem"
                        className="profile-review__menu-item"
                        onClick={() => {
                          closeMenu();
                          setIsReportOpen(true);
                        }}
                      >
                        <RiFlagLine size={16} aria-hidden="true" />
                        Пожаловаться
                      </button>
                    )}

                    {canDisputeReview && (
                      <button
                        type="button"
                        role="menuitem"
                        className="profile-review__menu-item"
                        onClick={() => {
                          closeMenu();
                          setIsDisputeOpen(true);
                        }}
                      >
                        <RiScales3Line size={16} aria-hidden="true" />
                        Оспорить
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div ref={textRef} className="profile-review__text-wrap">
          <DescriptionElem
            className={`profile-review__text${
              isLongReview && !isExpanded
                ? " profile-review__text--clamped"
                : ""
            }`}
          >
            {currentReview.text}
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
            {formatDate(currentReview.created_at)}
          </span>
        </div>
      </article>

      {isEditOpen && (
        <ReviewModal
          isSubmitting={isUpdating}
          onClose={() => setIsEditOpen(false)}
          onSubmit={(rating, text) => void handleEditSubmit(rating, text)}
          initialRating={Math.round(currentReview.rating)}
          initialText={currentReview.text ?? ""}
          title="Редактировать отзыв"
          description="Измените оценку или текст отзыва"
          submitLabel="Сохранить"
          submittingLabel="Сохранение..."
        />
      )}

      {isReportOpen && (
        <ReportReasonModal
          isSubmitting={isReporting}
          onClose={() => setIsReportOpen(false)}
          onSubmit={(reason) => void handleReportSubmit(reason)}
        />
      )}

      {isDisputeOpen && (
        <DisputeReasonModal
          isSubmitting={isDisputing}
          onClose={() => setIsDisputeOpen(false)}
          onSubmit={(reason) => void handleDisputeSubmit(reason)}
        />
      )}
    </>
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
