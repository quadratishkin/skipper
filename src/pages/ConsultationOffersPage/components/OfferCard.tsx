import type { ConsultationOffer } from "../../../api/consultationOffers";
import type { PublicProfile } from "../../../api/profile";
import {
  formatOfferPrice,
  getConsultationTypeLabel,
} from "../../../utils/consultationOffer";
import { formatDateTime } from "../../../utils/formatters";
import { OFFER_STATUS_LABELS } from "../consts";
import { PersonBadge } from "./PersonBadge";

type OfferCardProps = {
  offer: ConsultationOffer;
  counterpart?: PublicProfile;
  counterpartId: number;
  currentUserId?: number;
  isBusy: boolean;
  onAccept: (offer: ConsultationOffer) => void;
  onReject: (offer: ConsultationOffer) => void;
};

export const OfferCard = ({
  offer,
  counterpart,
  counterpartId,
  currentUserId,
  isBusy,
  onAccept,
  onReject,
}: OfferCardProps) => {
  const priceLabel = formatOfferPrice(offer.price);

  return (
    <article className="consultation-offers__card">
      <div className="consultation-offers__card-head">
        <PersonBadge profile={counterpart} fallbackId={counterpartId} />
        <span
          className={`consultation-offers__status consultation-offers__status--${offer.status}`}
        >
          {OFFER_STATUS_LABELS[offer.status]}
        </span>
      </div>

      <h2 className="consultation-offers__card-title">{offer.title}</h2>

      <p className="consultation-offers__description">{offer.description}</p>

      <dl className="consultation-offers__meta">
        <div>
          <dt>Формат</dt>
          <dd>
            {getConsultationTypeLabel(
              offer.consultation_type ?? "single",
              offer.sessions_count,
            )}
          </dd>
        </div>
        {offer.starts_at && (
          <div>
            <dt>Начало</dt>
            <dd>{formatDateTime(offer.starts_at)}</dd>
          </div>
        )}
        {typeof offer.duration_minutes === "number" && (
          <div>
            <dt>Длительность</dt>
            <dd>{offer.duration_minutes} мин</dd>
          </div>
        )}
        {priceLabel && (
          <div>
            <dt>
              {offer.consultation_type === "series"
                ? "Стоимость серии"
                : "Стоимость"}
            </dt>
            <dd>
              {priceLabel}
              {offer.consultation_type === "series" && " за все встречи"}
            </dd>
          </div>
        )}
        <div>
          <dt>Создано</dt>
          <dd>{formatDateTime(offer.created_at)}</dd>
        </div>
        {offer.decided_at && (
          <div>
            <dt>Дата ответа</dt>
            <dd>{formatDateTime(offer.decided_at)}</dd>
          </div>
        )}
      </dl>

      {offer.status === "pending" && offer.mentee_id === currentUserId && (
        <div className="consultation-offers__actions">
          <button
            type="button"
            className="consultation-offers__action consultation-offers__action--primary"
            onClick={() => onAccept(offer)}
            disabled={isBusy}
          >
            Принять
          </button>
          <button
            type="button"
            className="consultation-offers__action consultation-offers__action--danger"
            onClick={() => onReject(offer)}
            disabled={isBusy}
          >
            Отклонить
          </button>
        </div>
      )}
    </article>
  );
};
