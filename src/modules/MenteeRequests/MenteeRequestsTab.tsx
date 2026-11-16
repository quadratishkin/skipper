import { MenteeRequestCard } from "./MenteeRequestCard";
import type { MenteeRequestsTabProps } from "./types";
import { MainActiveButton } from "../../components/ui/FormButtons";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import "./MenteeRequests.scss";

export const MenteeRequestsTab = ({
  requests,
  onCreate,
  onEdit,
  onDelete,
}: MenteeRequestsTabProps) => (
  <div className="profile-tab-content">
    <div className="profile-page-head profile-page-head--with-action">
      <TitleElem level={1} className="profile-page-head__title">
        Мои заявки
      </TitleElem>

      <MainActiveButton onClick={onCreate}>Создать заявку</MainActiveButton>
    </div>

    {requests.length === 0 ? (
      <section className="profile-block mentee-requests__empty">
        <TitleElem level={2} className="profile-block__title">
          Заявок пока нет
        </TitleElem>

        <DescriptionElem className="mentee-requests__empty-text">
          Создайте заявку — менторы с подходящим опытом смогут откликнуться на
          вашу задачу.
        </DescriptionElem>
      </section>
    ) : (
      <div className="mentee-requests">
        {requests.map((request) => (
          <MenteeRequestCard
            key={request.id}
            request={request}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    )}
  </div>
);
