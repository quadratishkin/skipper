import { getReviewById } from "../../../api/reviews";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { useAsyncData } from "../../../hooks/useAsyncData";
import { formatDate, formatPersonName } from "../../../utils/formatters";
import "./AdminReportReview.scss";

type AdminReportReviewProps = {
  reviewId: number;
};

export const AdminReportReview = ({ reviewId }: AdminReportReviewProps) => {
  const {
    data: review,
    isLoading,
    error,
  } = useAsyncData(() => getReviewById(reviewId), {
    requestKey: reviewId,
    errorMessage: "Не удалось загрузить отзыв",
  });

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
