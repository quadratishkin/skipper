import { Link } from "react-router";

import type { MenteeRequestCardProps } from "./types";
import {
  DeleteButton,
  EditButton,
  ExtraButton,
} from "../../components/ui/FormButtons";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import { formatCurrency, formatDate } from "../../utils/formatters";

const formatBudget = (budget: number | null): string =>
  budget === null ? "Затрудняюсь указать" : `до ${formatCurrency(budget)}`;

export const MenteeRequestCard = ({
  request,
  onEdit,
  onDelete,
  onClose,
}: MenteeRequestCardProps) => (
  <article className="mentee-request">
    <div className="mentee-request__head">
      <div className="mentee-request__heading">
        <TitleElem level={3} className="mentee-request__title">
          <Link
            className="mentee-request__title-link"
            to={ROUTES.request(String(request.id))}
          >
            {request.title}
          </Link>
        </TitleElem>
        <DescriptionElem className="mentee-request__industry">
          {request.industry?.name ?? "Отрасль не указана"}
        </DescriptionElem>
      </div>

      <span
        className={`mentee-request__status mentee-request__status--${request.status}`}
      >
        {request.status === "open" ? "Открыта" : "Закрыта"}
      </span>
    </div>

    <DescriptionElem className="mentee-request__description">
      {request.description}
    </DescriptionElem>

    <div className="mentee-request__details">
      {request.deadline && (
        <span className="mentee-request__deadline">
          Актуальна до {formatDate(request.deadline)}
        </span>
      )}

      <div className="mentee-request__meta">
        <span className="mentee-request__budget">
          Бюджет: {formatBudget(request.budget)}
        </span>

        <span className="mentee-request__created">
          Создана {formatDate(request.created_at)}
        </span>
      </div>
    </div>

    <div className="mentee-request__actions">
      {request.status === "open" && (
        <EditButton onClick={() => onEdit(request.id)}>
          Редактировать
        </EditButton>
      )}

      {request.status === "open" && (
        <ExtraButton onClick={() => onClose(request.id)}>
          Закрыть заявку
        </ExtraButton>
      )}

      <DeleteButton onClick={() => onDelete(request.id)}>Удалить</DeleteButton>
    </div>
  </article>
);
