import {
  formatCurrency,
  formatDateTime,
  formatSessionsCount,
} from "../../../utils/formatters";
import type { MessengerOffer, MessengerOfferStatus } from "../types";

type MessengerProposalProps = {
  offer: MessengerOffer;
  time: string;
  isOwn: boolean;
  onStatusChange: (status: MessengerOfferStatus) => void;
};

const PROPOSAL_STATUS_LABELS: Record<MessengerOffer["status"], string> = {
  pending: "Ожидает ответа",
  accepted: "Принято",
  rejected: "Отклонено",
  withdrawn: "Отозвано",
};

export const MessengerProposal = ({
  offer,
  time,
  isOwn,
  onStatusChange,
}: MessengerProposalProps) => (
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
      {offer.startsAt && (
        <div>
          <dt>Начало</dt>
          <dd>{formatDateTime(offer.startsAt)}</dd>
        </div>
      )}

      <div>
        <dt>Формат</dt>
        <dd>
          {offer.isMultiSession
            ? (formatSessionsCount(offer.sessionsCount) ?? "Многоразовая")
            : `${offer.durationMinutes} мин`}
        </dd>
      </div>

      <div>
        <dt>Стоимость</dt>
        <dd>{formatCurrency(offer.price)}</dd>
      </div>

      <div>
        <dt>Статус</dt>
        <dd
          className={`messenger__proposal-status messenger__proposal-status--${offer.status}`}
        >
          {PROPOSAL_STATUS_LABELS[offer.status]}
        </dd>
      </div>
    </dl>

    {offer.status === "pending" && (
      <div className="messenger__proposal-actions">
        {isOwn ? (
          <button
            type="button"
            className="messenger__proposal-action messenger__proposal-action--danger"
            onClick={() => onStatusChange("withdrawn")}
          >
            Отозвать предложение
          </button>
        ) : (
          <>
            <button
              type="button"
              className="messenger__proposal-action messenger__proposal-action--primary"
              onClick={() => onStatusChange("accepted")}
            >
              Принять
            </button>
            <button
              type="button"
              className="messenger__proposal-action messenger__proposal-action--danger"
              onClick={() => onStatusChange("rejected")}
            >
              Отклонить
            </button>
          </>
        )}
      </div>
    )}
  </article>
);
