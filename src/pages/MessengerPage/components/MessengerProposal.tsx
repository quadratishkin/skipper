import {
  formatOfferPrice,
  getConsultationTypeLabel,
} from "../../../utils/consultationOffer";
import { formatDateTime } from "../../../utils/formatters";
import type { MessengerOffer, MessengerOfferStatus } from "../types";

type MessengerProposalProps = {
  offer: MessengerOffer;
  time: string;
  isOwn: boolean;
  isUpdating: boolean;
  onStatusChange: (status: MessengerOfferStatus) => void;
};

const PROPOSAL_STATUS_LABELS: Record<MessengerOffer["status"], string> = {
  pending: "Ожидает ответа",
  accepted: "Принято",
  rejected: "Отклонено",
};

export const MessengerProposal = ({
  offer,
  time,
  isOwn,
  isUpdating,
  onStatusChange,
}: MessengerProposalProps) => {
  const priceLabel = formatOfferPrice(offer.price);

  return (
    <article className="messenger__proposal">
      <div className="messenger__proposal-head">
        <span className="messenger__proposal-label">
          Предложение консультации
        </span>
        <span className="messenger__proposal-time">{time}</span>
      </div>

      <h3 className="messenger__proposal-title">{offer.title}</h3>

      <p className="messenger__proposal-description">{offer.description}</p>

      <dl className="messenger__proposal-meta">
        <div>
          <dt>Формат</dt>
          <dd>
            {getConsultationTypeLabel(
              offer.consultationType,
              offer.sessionsCount,
            )}
          </dd>
        </div>

        {offer.startsAt && (
          <div>
            <dt>Начало</dt>
            <dd>{formatDateTime(offer.startsAt)}</dd>
          </div>
        )}

        {typeof offer.durationMinutes === "number" && (
          <div>
            <dt>Длительность</dt>
            <dd>{offer.durationMinutes} мин</dd>
          </div>
        )}

        {priceLabel && (
          <div>
            <dt>
              {offer.consultationType === "series"
                ? "Стоимость серии"
                : "Стоимость"}
            </dt>
            <dd>
              {priceLabel}
              {offer.consultationType === "series" && " за все встречи"}
            </dd>
          </div>
        )}

        <div>
          <dt>Статус</dt>
          <dd
            className={`messenger__proposal-status messenger__proposal-status--${offer.status}`}
          >
            {PROPOSAL_STATUS_LABELS[offer.status]}
          </dd>
        </div>
      </dl>

      {offer.status === "pending" && !isOwn && (
        <div className="messenger__proposal-actions">
          <button
            type="button"
            className="messenger__proposal-action messenger__proposal-action--primary"
            onClick={() => onStatusChange("accepted")}
            disabled={isUpdating}
          >
            Принять
          </button>
          <button
            type="button"
            className="messenger__proposal-action messenger__proposal-action--danger"
            onClick={() => onStatusChange("rejected")}
            disabled={isUpdating}
          >
            Отклонить
          </button>
        </div>
      )}
    </article>
  );
};
