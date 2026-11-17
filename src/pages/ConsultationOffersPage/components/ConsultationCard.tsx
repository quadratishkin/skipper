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
  onConduct,
  onConfirm,
  onCancel,
  onSessionsChange,
}: ConsultationCardProps) => {
  const isMentorSide = consultation.offer.mentor_id === currentUserId;
  const isMultiSession = consultation.sessions_count > 1;
  const allSessionsCompleted =
    !isMultiSession ||
    consultation.completed_sessions_count >= consultation.sessions_count;
  const canEditSessions =
    isMentorSide &&
    isMultiSession &&
    consultation.status === "active" &&
    !consultation.isAwaitingConfirmation;
  const canConduct =
    isMentorSide &&
    consultation.status === "active" &&
    !consultation.isAwaitingConfirmation &&
    allSessionsCompleted;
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

      {isMultiSession && (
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
