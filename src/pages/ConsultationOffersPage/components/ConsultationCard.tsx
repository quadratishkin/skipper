import type { Consultation } from "../../../api/consultations";
import type { PublicProfile } from "../../../api/profile";
import { formatDateTime } from "../../../utils/formatters";
import { CONSULTATION_STATUS_LABELS } from "../consts";
import { PersonBadge } from "./PersonBadge";

type ConsultationCardProps = {
  consultation: Consultation;
  counterpart?: PublicProfile;
  counterpartId: number;
  currentUserId?: number;
  actionId: number | null;
  onConduct: (consultation: Consultation) => void;
  onConfirm: (consultation: Consultation) => void;
  onCancel: (consultation: Consultation) => void;
};

export const ConsultationCard = ({
  consultation,
  counterpart,
  counterpartId,
  currentUserId,
  actionId,
  onConduct,
  onConfirm,
  onCancel,
}: ConsultationCardProps) => {
  const isMentorSide = consultation.offer.mentor_id === currentUserId;
  const canConduct =
    isMentorSide &&
    consultation.status === "active" &&
    !consultation.isAwaitingConfirmation;
  const canConfirm =
    !isMentorSide &&
    consultation.status === "active" &&
    consultation.isAwaitingConfirmation;
  const canCancel =
    consultation.status === "active" && !consultation.isAwaitingConfirmation;
  const isBusy = actionId === consultation.id;

  return (
    <article className="consultation-offers__card">
      <div className="consultation-offers__card-head">
        <PersonBadge profile={counterpart} fallbackId={counterpartId} />
        <span
          className={`consultation-offers__status consultation-offers__status--${consultation.status}`}
        >
          {CONSULTATION_STATUS_LABELS[consultation.status]}
        </span>
      </div>

      <h2 className="consultation-offers__card-title">
        {consultation.offer.title}
      </h2>

      <p className="consultation-offers__description">
        {consultation.offer.description}
      </p>

      <dl className="consultation-offers__meta">
        <div>
          <dt>Начало</dt>
          <dd>{formatDateTime(consultation.offer.starts_at)}</dd>
        </div>
        <div>
          <dt>Длительность</dt>
          <dd>{consultation.offer.duration_minutes} мин</dd>
        </div>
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
        {consultation.awaiting_since && (
          <div>
            <dt>Ожидает с</dt>
            <dd>{formatDateTime(consultation.awaiting_since)}</dd>
          </div>
        )}
        {consultation.cancellation_reason && (
          <div>
            <dt>Причина отмены</dt>
            <dd>{consultation.cancellation_reason}</dd>
          </div>
        )}
      </dl>

      {(canConduct || canConfirm || canCancel) && (
        <div className="consultation-offers__actions">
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
    </article>
  );
};
