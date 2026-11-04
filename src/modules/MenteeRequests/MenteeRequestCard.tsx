import { DeleteButton, EditButton } from "../../components/FormButtons";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/TextElem/Title/TitleElem";
import type { MenteeRequest } from "../../data/MenteeRequestsData";
import { formatCurrency, formatDate } from "../../utils/formatters";

const formatBudget = (request: MenteeRequest): string => {
  if (
    request.budgetUnknown ||
    (request.budgetFrom == null && request.budgetTo == null)
  ) {
    return "Затрудняюсь указать";
  }

  if (request.budgetFrom != null && request.budgetTo != null) {
    return `${formatCurrency(request.budgetFrom)} — ${formatCurrency(
      request.budgetTo,
    )}`;
  }

  if (request.budgetFrom != null) {
    return `от ${formatCurrency(request.budgetFrom)}`;
  }

  return `до ${formatCurrency(request.budgetTo ?? 0)}`;
};

type MenteeRequestCardProps = {
  request: MenteeRequest;
  onEdit: (requestId: string) => void;
  onDelete: (requestId: string) => void;
};

export const MenteeRequestCard = ({
  request,
  onEdit,
  onDelete,
}: MenteeRequestCardProps) => (
  <article className="mentee-request">
    <div className="mentee-request__head">
      <div className="mentee-request__heading">
        <TitleElem level={3} className="mentee-request__title">
          {request.title}
        </TitleElem>
        <DescriptionElem className="mentee-request__industry">
          {request.industry}
        </DescriptionElem>
      </div>

      {request.deadline && (
        <span className="mentee-request__deadline">
          Актуальна до {formatDate(request.deadline)}
        </span>
      )}
    </div>

    {request.skills.length > 0 && (
      <ul className="mentee-request__skills">
        {request.skills.map((skill) => (
          <li className="mentee-request__skill" key={skill}>
            {skill}
          </li>
        ))}
      </ul>
    )}

    <DescriptionElem className="mentee-request__description">
      {request.description}
    </DescriptionElem>

    <span className="mentee-request__budget">
      Бюджет: {formatBudget(request)}
    </span>

    <span className="mentee-request__created">
      Создана {formatDate(request.createdAt)}
    </span>

    <div className="mentee-request__actions">
      <EditButton onClick={() => onEdit(request.id)}>Редактировать</EditButton>

      <DeleteButton onClick={() => onDelete(request.id)}>Удалить</DeleteButton>
    </div>
  </article>
);
