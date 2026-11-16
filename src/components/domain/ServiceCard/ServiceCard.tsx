import { RiDeleteBinLine, RiPencilLine } from "react-icons/ri";

import type { ServiceCardProps } from "./types";
import { formatCurrency, formatSessionsCount } from "../../../utils/formatters";
import { DeleteButton, EditButton } from "../../ui/FormButtons";
import { DescriptionElem } from "../../ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../ui/TextElem/Title/TitleElem";
import "./ServiceCard.scss";

export const ServiceCard = ({
  service,
  onEdit,
  onDelete,
}: ServiceCardProps) => {
  const sessionsLabel = formatSessionsCount(service.sessions_count);
  const durationLabel =
    service.session_duration_minutes != null
      ? `${service.session_duration_minutes} мин`
      : null;
  const meta = [sessionsLabel, durationLabel].filter(Boolean).join(" · ");
  const price =
    service.price_amount != null
      ? formatCurrency(service.price_amount / 100, service.currency || "RUB")
      : null;
  const hasActions = Boolean(onEdit || onDelete);

  return (
    <article
      className={`service-card${hasActions ? " service-card--with-actions" : ""}`}
    >
      {hasActions && (
        <div className="service-card__actions">
          {onEdit && (
            <EditButton
              className="service-card__action"
              onClick={() => onEdit(service)}
              aria-label={`Редактировать услугу ${service.title}`}
              title="Редактировать услугу"
            >
              <RiPencilLine size={16} aria-hidden="true" />
            </EditButton>
          )}

          {onDelete && (
            <DeleteButton
              className="service-card__action"
              onClick={() => onDelete(service)}
              aria-label={`Удалить услугу ${service.title}`}
              title="Удалить услугу"
            >
              <RiDeleteBinLine size={16} aria-hidden="true" />
            </DeleteButton>
          )}
        </div>
      )}

      <div className="service-card__head">
        <TitleElem level={3} className="service-card__title">
          {service.title}
        </TitleElem>
      </div>

      {price && <span className="service-card__price">{price}</span>}

      {service.description?.trim() && (
        <DescriptionElem className="service-card__description">
          {service.description}
        </DescriptionElem>
      )}

      {meta && (
        <DescriptionElem className="service-card__meta">{meta}</DescriptionElem>
      )}
    </article>
  );
};
