import { useState } from "react";
import { RiChat3Line, RiFileList3Line, RiSearchLine } from "react-icons/ri";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import { SidebarMenu } from "../../components/navigation/SidebarMenu/SidebarMenu";
import type { SidebarMenuItem } from "../../components/navigation/SidebarMenu/types";
import { MainActiveButton } from "../../components/ui/FormButtons";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import {
  deleteMenteeRequest,
  getMenteeRequests,
  getMenteeRequestsForSearch,
  type MenteeRequest,
} from "../../data/MenteeRequestsData";
import { useAuth } from "../../hooks/useAuth";
import { USE_MOCKS } from "../../mocks";
import { MOCK_MENTEE_REQUESTS } from "../../mocks/menteeRequests";
import { MenteeRequestCard } from "../../modules/MenteeRequests";
import { UserRole } from "../../types/user";
import { formatDate } from "../../utils/formatters";
import "./RequestsPage.scss";
import "../../modules/MenteeRequests/MenteeRequests.scss";

type RequestsSection = "my" | "search";

const MENU_ITEMS: SidebarMenuItem<RequestsSection>[] = [
  {
    id: "my",
    label: "Мои заявки",
    icon: RiFileList3Line,
  },
  {
    id: "search",
    label: "Поиск заявок",
    icon: RiSearchLine,
  },
];

export const RequestsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<RequestsSection>("my");
  const [searchQuery, setSearchQuery] = useState("");
  const [requests, setRequests] = useState<MenteeRequest[]>(() =>
    user ? getMenteeRequests(user.id) : [],
  );
  const [searchRequests, setSearchRequests] = useState<MenteeRequest[]>(() => {
    const localRequests = getMenteeRequestsForSearch();
    const mockRequests = USE_MOCKS ? MOCK_MENTEE_REQUESTS : [];
    const uniqueRequests = new Map<string, MenteeRequest>();

    [...mockRequests, ...localRequests].forEach((request) => {
      uniqueRequests.set(request.id, request);
    });

    return [...uniqueRequests.values()].sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime(),
    );
  });

  const isAdmin = user?.role === UserRole.ADMIN;
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredRequests = searchRequests.filter(
    ({ title, industry, skills, description }) =>
      !normalizedQuery ||
      title.toLowerCase().includes(normalizedQuery) ||
      industry.toLowerCase().includes(normalizedQuery) ||
      description.toLowerCase().includes(normalizedQuery) ||
      skills.some((skill) => skill.toLowerCase().includes(normalizedQuery)),
  );

  const handleSectionChange = (section: RequestsSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (requestId: string) => {
    if (!user) return;

    if (!window.confirm("Удалить заявку?")) return;

    deleteMenteeRequest(user.id, requestId);
    setRequests((prev) => prev.filter((request) => request.id !== requestId));
    setSearchRequests((prev) =>
      prev.filter((request) => request.id !== requestId),
    );
    toast.success("Заявка удалена");
  };

  const handleRespond = (request: MenteeRequest) => {
    navigate(ROUTES.messenger, {
      state: {
        draftMentor: {
          id: request.authorId,
          name: request.authorName,
        },
      },
    });
  };

  if (isAdmin) {
    return (
      <section
        className="requests-page requests-page--standalone"
        aria-label="Заявки"
      >
        <div className="container">
          <div className="requests-page__wrapper">
            <div className="requests-page__head">
              <TitleElem level={1} className="requests-page__title">
                Заявки
              </TitleElem>
            </div>

            <section className="requests-page__empty">
              <TitleElem level={2} className="requests-page__empty-title">
                Раздел в разработке
              </TitleElem>
              <DescriptionElem className="requests-page__empty-text">
                Управление заявками для администраторов появится позже.
              </DescriptionElem>
            </section>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="profile">
      <div className="container">
        <div className="profile__layout">
          <SidebarMenu
            ariaLabel="Разделы заявок"
            navAriaLabel="Навигация по заявкам"
            items={MENU_ITEMS}
            activeId={activeSection}
            onSelect={handleSectionChange}
          />

          <div className="profile__main">
            <section className="requests-page">
              <div className="requests-page__wrapper">
                <div className="requests-page__head">
                  <TitleElem level={1} className="requests-page__title">
                    {activeSection === "my" ? "Мои заявки" : "Поиск заявок"}
                  </TitleElem>

                  {activeSection === "my" && (
                    <MainActiveButton
                      onClick={() => navigate(ROUTES.createRequest)}
                    >
                      Создать заявку
                    </MainActiveButton>
                  )}
                </div>

                {activeSection === "my" ? (
                  requests.length === 0 ? (
                    <section className="requests-page__empty">
                      <TitleElem
                        level={2}
                        className="requests-page__empty-title"
                      >
                        Заявок пока нет
                      </TitleElem>
                      <DescriptionElem className="requests-page__empty-text">
                        Создайте заявку — менторы с подходящим опытом смогут
                        откликнуться на вашу задачу.
                      </DescriptionElem>
                    </section>
                  ) : (
                    <div className="mentee-requests">
                      {requests.map((request) => (
                        <MenteeRequestCard
                          key={request.id}
                          request={request}
                          onEdit={(requestId) =>
                            navigate(ROUTES.editRequest(requestId))
                          }
                          onDelete={handleDelete}
                        />
                      ))}
                    </div>
                  )
                ) : (
                  <>
                    <label className="requests-page__search">
                      <RiSearchLine
                        className="requests-page__search-icon"
                        size={18}
                        aria-hidden="true"
                      />
                      <input
                        className="requests-page__search-input"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Поиск по названию, отрасли или навыку"
                        aria-label="Поиск заявок"
                      />
                    </label>

                    {searchRequests.length === 0 ? (
                      <section className="requests-page__empty">
                        <TitleElem
                          level={2}
                          className="requests-page__empty-title"
                        >
                          Заявок пока нет
                        </TitleElem>
                        <DescriptionElem className="requests-page__empty-text">
                          Здесь появятся заявки, которые менти создали через
                          раздел «Мои заявки».
                        </DescriptionElem>
                      </section>
                    ) : filteredRequests.length === 0 ? (
                      <section className="requests-page__empty">
                        <TitleElem
                          level={2}
                          className="requests-page__empty-title"
                        >
                          Заявки не найдены
                        </TitleElem>
                        <DescriptionElem className="requests-page__empty-text">
                          Попробуйте изменить поисковый запрос.
                        </DescriptionElem>
                      </section>
                    ) : (
                      <div className="requests-page__search-list">
                        {filteredRequests.map((request) => {
                          const canRespond = request.authorId !== user?.id;

                          return (
                            <article
                              className="requests-page__search-item"
                              key={request.id}
                            >
                              <span className="requests-page__search-title">
                                {request.title}
                              </span>
                              <span className="requests-page__search-industry">
                                {request.industry}
                              </span>
                              <span className="requests-page__search-skills">
                                {request.skills.join(" • ") ||
                                  "Навыки не указаны"}
                              </span>
                              <span className="requests-page__search-description">
                                {request.description}
                              </span>
                              <span className="requests-page__search-meta">
                                Автор: {request.authorName} · Создана{" "}
                                {formatDate(request.createdAt)}
                              </span>

                              {canRespond && (
                                <div className="requests-page__search-actions">
                                  <MainActiveButton
                                    className="requests-page__respond-button"
                                    onClick={() => handleRespond(request)}
                                  >
                                    <RiChat3Line size={18} aria-hidden="true" />
                                    Откликнуться
                                  </MainActiveButton>
                                </div>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
