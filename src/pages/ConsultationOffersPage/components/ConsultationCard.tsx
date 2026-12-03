import type { Consultation } from "../../../api/consultations";
import type { PublicProfile } from "../../../api/profile";
import {
  formatOfferPrice,
  getConsultationTypeLabel,
} from "../../../utils/consultationOffer";
import { formatDateTime } from "../../../utils/formatters";
import { CONSULTATION_STATUS_LABELS } from "../consts";
import { PersonBadge } from "./PersonBadge";

type ConsultationCardProps = {
  consultation: Consultation;
  counterpart?: PublicProfile;
  counterpartId: number;
  currentUserId?: number;
  actionId: number | null;
  isReviewed: boolean;
  onConduct: (consultation: Consultation) => void;
  onConfirm: (consultation: Consultation) => void;
  onDispute: (consultation: Consultation) => void;
  onCancel: (consultation: Consultation) => void;
  onReview: (consultation: Consultation) => void;
  onSessionsChange: (
    consultation: Consultation,
    completedSessions: number,
  ) => void;
};

export const ConsultationCard = ({
  consultation,
  counterpart,
  counterpartId,
  currentUserId,
  actionId,
  isReviewed,
  onConduct,
  onConfirm,
  onDispute,
  onCancel,
  onReview,
  onSessionsChange,
}: ConsultationCardProps) => {
  const priceLabel = formatOfferPrice(consultation.offer.price);
  const isMentorSide = consultation.offer.mentor_id === currentUserId;
  const isSeries = consultation.offer.consultation_type === "series";
  const canEditSessions =
    isMentorSide && isSeries && consultation.status === "active";
  const canConduct =
    isMentorSide &&
    !isSeries &&
    consultation.status === "active" &&
    !consultation.isAwaitingConfirmation;
  const canConfirm =
    !isMentorSide &&
    consultation.status === "active" &&
    consultation.isAwaitingConfirmation;
  const canDispute = canConfirm;
  const canCancel =
    consultation.status === "active" && !consultation.isAwaitingConfirmation;
  const canReview =
    !isMentorSide && consultation.status === "completed" && !isReviewed;
  const isBusy = actionId === consultation.id;
  const statusTone = consultation.isAwaitingConfirmation
    ? "awaiting"
    : consultation.status;
  const statusLabel = consultation.isAwaitingConfirmation
    ? "Ожидает подтверждения"
    : CONSULTATION_STATUS_LABELS[consultation.status];

  return (
    <article
      className="consultation-offers__card"
      id={`consultation-${consultation.id}`}
    >
      <div className="consultation-offers__card-head">
        <PersonBadge profile={counterpart} fallbackId={counterpartId} />
        <span
          className={`consultation-offers__status consultation-offers__status--${statusTone}`}
        >
          {statusLabel}
        </span>
      </div>

      <h2 className="consultation-offers__card-title">
        {consultation.offer.title}
      </h2>

      <p className="consultation-offers__description">
        {consultation.offer.description}
      </p>

      {isSeries && (
        <div className="consultation-offers__sessions">
          <span className="consultation-offers__sessions-label">
            Проведено встреч
          </span>

          <div className="consultation-offers__sessions-control">
            {canEditSessions && (
              <button
                type="button"
                className="consultation-offers__sessions-button"
                onClick={() =>
                  onSessionsChange(
                    consultation,
                    Math.max(0, consultation.completed_sessions_count - 1),
                  )
                }
                disabled={isBusy || consultation.completed_sessions_count === 0}
                aria-label="Уменьшить количество проведённых встреч"
              >
                −
              </button>
            )}

            <span className="consultation-offers__sessions-value">
              {consultation.completed_sessions_count} из{" "}
              {consultation.sessions_count}
            </span>

            {canEditSessions && (
              <button
                type="button"
                className="consultation-offers__sessions-button"
                onClick={() =>
                  onSessionsChange(
                    consultation,
                    Math.min(
                      consultation.sessions_count,
                      consultation.completed_sessions_count + 1,
                    ),
                  )
                }
                disabled={
                  isBusy ||
                  consultation.completed_sessions_count >=
                    consultation.sessions_count
                }
                aria-label="Увеличить количество проведённых встреч"
              >
                +
              </button>
            )}
          </div>
        </div>
      )}

      <dl className="consultation-offers__meta">
        <div>
          <dt>Формат</dt>
          <dd>
            {getConsultationTypeLabel(
              consultation.offer.consultation_type ?? "single",
              consultation.offer.sessions_count,
            )}
          </dd>
        </div>
        {consultation.offer.starts_at && (
          <div>
            <dt>Начало</dt>
            <dd>{formatDateTime(consultation.offer.starts_at)}</dd>
          </div>
        )}
        {typeof consultation.offer.duration_minutes === "number" && (
          <div>
            <dt>Длительность</dt>
            <dd>{consultation.offer.duration_minutes} мин</dd>
          </div>
        )}
        {priceLabel && (
          <div>
            <dt>
              {consultation.offer.consultation_type === "series"
                ? "Стоимость серии"
                : "Стоимость"}
            </dt>
            <dd>
              {priceLabel}
              {consultation.offer.consultation_type === "series" &&
                " за все встречи"}
            </dd>
          </div>
        )}
        <div>
          <dt>Создано</dt>
          <dd>{formatDateTime(consultation.created_at)}</dd>
        </div>
        {consultation.completed_at && (
          <div>
            <dt>Выполнена</dt>
            <dd>{formatDateTime(consultation.completed_at)}</dd>
          </div>
        )}
        {consultation.isAwaitingConfirmation && consultation.awaiting_since && (
          <div>
            <dt>Ожидает с</dt>
            <dd>{formatDateTime(consultation.awaiting_since)}</dd>
          </div>
        )}
      </dl>

      {(canConduct || canConfirm || canDispute || canCancel || canReview) && (
        <div className="consultation-offers__actions">
          {canReview && (
            <button
              type="button"
              className="consultation-offers__action consultation-offers__action--primary"
              onClick={() => onReview(consultation)}
              disabled={isBusy}
            >
              Оставить отзыв
            </button>
          )}
          {canConduct && (
            <button
              type="button"
              className="consultation-offers__action consultation-offers__action--primary"
              onClick={() => onConduct(consultation)}
              disabled={isBusy}
            >
              Отметить проведённой
            </button>
          )}
          {canConfirm && (
            <button
              type="button"
              className="consultation-offers__action consultation-offers__action--primary"
              onClick={() => onConfirm(consultation)}
              disabled={isBusy}
            >
              Подтвердить завершение
            </button>
          )}
          {canDispute && (
            <button
              type="button"
              className="consultation-offers__action consultation-offers__action--secondary"
              onClick={() => onDispute(consultation)}
              disabled={isBusy}
            >
              Оспорить
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              className="consultation-offers__action consultation-offers__action--danger"
              onClick={() => onCancel(consultation)}
              disabled={isBusy}
            >
              Отменить
            </button>
          )}
        </div>
      )}

      {consultation.cancellation_reason && (
        <p className="consultation-offers__reason consultation-offers__reason--cancel">
          <span className="consultation-offers__reason-label">
            Причина отмены:
          </span>{" "}
          {consultation.cancellation_reason}
        </p>
      )}

      {consultation.dispute_reason && (
        <p className="consultation-offers__reason consultation-offers__reason--dispute">
          <span className="consultation-offers__reason-label">
            Причина возражения:
          </span>{" "}
          {consultation.dispute_reason}
        </p>
      )}
    </article>
  );
};
