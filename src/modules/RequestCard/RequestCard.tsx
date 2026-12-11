import { Link } from "react-router";

import type { RequestCardProps } from "./types";
import {
  DeleteButton,
  EditButton,
  ExtraButton,
} from "../../components/ui/FormButtons";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import {
  formatCurrency,
  formatDate,
  formatPersonName,
  getInitials,
} from "../../utils/formatters";
import "./RequestCard.scss";

const getBudgetLabel = (budget: number | null): string =>
  budget === null ? "Затрудняюсь указать" : `до ${formatCurrency(budget)}`;

export const RequestCard = ({
  request,
  variant,
  onEdit,
  onClose,
  onDelete,
  onWrite,
}: RequestCardProps) => {
  const isMy = variant === "my";
  const authorName =
    formatPersonName(request.author.name, request.author.last_name) ||
    "Пользователь Skipper";

  return (
    <article className={`request-card request-card--${variant}`}>
      <div className="request-card__head">
        <div className="request-card__heading">
          <TitleElem level={3} className="request-card__title">
            <Link
              className="request-card__title-link"
              to={ROUTES.request(String(request.id))}
            >
              {request.title}
            </Link>
          </TitleElem>
          <DescriptionElem className="request-card__industry">
            {request.industry?.name ?? "Отрасль не указана"}
          </DescriptionElem>
        </div>

        {isMy && (
          <span
            className={`request-card__status request-card__status--${request.status}`}
          >
            {request.status === "open" ? "Открыта" : "Закрыта"}
          </span>
        )}
      </div>

      <DescriptionElem className="request-card__description">
        {request.description}
      </DescriptionElem>

      {(request.deadline || !isMy) && (
        <div className="request-card__details">
          {request.deadline && (
            <span className="request-card__deadline">
              Актуальна до {formatDate(request.deadline)}
            </span>
          )}

          {!isMy && (
            <span className="request-card__budget">
              Бюджет: {getBudgetLabel(request.budget)}
            </span>
          )}
        </div>
      )}

      <div className="request-card__footer">
        {isMy ? (
          <span className="request-card__budget">
            Бюджет: {getBudgetLabel(request.budget)}
          </span>
        ) : (
          <div className="request-card__author-block">
            <Link
              className="request-card__person"
              to={ROUTES.userProfile(request.author.id)}
              aria-label={`Открыть профиль автора: ${authorName}`}
            >
              <span className="request-card__avatar" aria-hidden="true">
                {request.author.avatar_url ? (
                  <img
                    className="request-card__avatar-image"
                    src={request.author.avatar_url}
                    alt=""
                  />
                ) : (
                  getInitials(request.author.name, request.author.last_name)
                )}
              </span>

              <span className="request-card__author">{authorName}</span>
            </Link>

            {onWrite && (
              <button
                type="button"
                className="request-card__write"
                onClick={() => onWrite(request)}
              >
                Написать
              </button>
            )}
          </div>
        )}

        <span className="request-card__created">
          Создана {formatDate(request.created_at)}
        </span>
      </div>

      {isMy && (onEdit || onClose || onDelete) && (
        <div className="request-card__actions">
          {request.status === "open" && onEdit && (
            <EditButton onClick={() => onEdit(request.id)}>
              Редактировать
            </EditButton>
          )}

          {request.status === "open" && onClose && (
            <ExtraButton onClick={() => onClose(request.id)}>
              Закрыть заявку
            </ExtraButton>
          )}

          {onDelete && (
            <DeleteButton onClick={() => onDelete(request.id)}>
              Удалить
            </DeleteButton>
          )}
        </div>
      )}
    </article>
  );
};
