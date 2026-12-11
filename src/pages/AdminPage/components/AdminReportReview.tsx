import { useEffect, useState } from "react";

import { getApiErrorMessage } from "../../../api/apiErrorMessage";
import { getReviewById } from "../../../api/reviews";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import type { ProfileReview } from "../../../types/review";
import { formatDate, formatPersonName } from "../../../utils/formatters";
import "./AdminReportReview.scss";

type AdminReportReviewProps = {
  reviewId: number;
};

export const AdminReportReview = ({ reviewId }: AdminReportReviewProps) => {
  const [review, setReview] = useState<ProfileReview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const load = async () => {
      try {
        const loadedReview = await getReviewById(reviewId);

        if (!isCancelled) {
          setReview(loadedReview);
          setError(null);
        }
      } catch (requestError) {
        if (!isCancelled) {
          setError(
            getApiErrorMessage(requestError, "Не удалось загрузить отзыв"),
          );
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    void load();

    return () => {
      isCancelled = true;
    };
  }, [reviewId]);

  return (
    <section className="admin-report__section">
      <h3>Отзыв</h3>

      {isLoading ? (
        <DescriptionElem className="admin-report__muted">
          Загрузка отзыва…
        </DescriptionElem>
      ) : error ? (
        <DescriptionElem className="admin-report__muted">
          {error}
        </DescriptionElem>
      ) : review ? (
        <>
          <div className="admin-report-review__meta">
            <span className="admin-report-review__rating">
              Оценка {review.rating} из 5
            </span>
            <span>
              {formatPersonName(review.author.name, review.author.last_name)}
            </span>
            <span>{formatDate(review.created_at)}</span>
          </div>

          <p className="admin-report__text">
            {review.text?.trim() || "Отзыв без текста"}
          </p>
        </>
      ) : (
        <DescriptionElem className="admin-report__muted">
          Отзыв не найден.
        </DescriptionElem>
      )}
    </section>
  );
};
