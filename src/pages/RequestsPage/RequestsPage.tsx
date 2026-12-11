import { useEffect, useState } from "react";
import { RiFileList3Line, RiSearchLine } from "react-icons/ri";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import { getApiErrorMessage } from "../../api/apiErrorMessage";
import {
  deleteHelpRequest,
  getHelpRequests,
  updateHelpRequest,
  type HelpRequest,
} from "../../api/helpRequests";
import { SidebarPageLayout } from "../../components/layout/SidebarPageLayout/SidebarPageLayout";
import type { SidebarMenuItem } from "../../components/navigation/SidebarMenu/types";
import { ConfirmModal } from "../../components/ui/ConfirmModal/ConfirmModal";
import { MainActiveButton } from "../../components/ui/FormButtons";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../hooks/useAuth";
import { RequestCard } from "../../modules/RequestCard";
import { UserRole } from "../../types/user";
import { formatPersonName } from "../../utils/formatters";
import "./RequestsPage.scss";

type RequestsSection = "my" | "search";

type RequestConfirmAction = {
  type: "delete" | "close";
  requestId: number;
};

const MY_REQUESTS_ITEM: SidebarMenuItem<RequestsSection> = {
  id: "my",
  label: "Мои заявки",
  icon: RiFileList3Line,
};

const SEARCH_REQUESTS_ITEM: SidebarMenuItem<RequestsSection> = {
  id: "search",
  label: "Поиск заявок",
  icon: RiSearchLine,
};

const getAuthorName = (request: HelpRequest): string =>
  formatPersonName(request.author.name, request.author.last_name) ||
  "Пользователь Skipper";

export const RequestsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<RequestsSection>("my");
  const [searchQuery, setSearchQuery] = useState("");
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] =
    useState<RequestConfirmAction | null>(null);
  const [isActionPending, setIsActionPending] = useState(false);

  const canSearchRequests = user?.role === UserRole.MENTOR;
  const menuItems = canSearchRequests
    ? [MY_REQUESTS_ITEM, SEARCH_REQUESTS_ITEM]
    : [MY_REQUESTS_ITEM];

  useEffect(() => {
    let isCancelled = false;

    const load = async () => {
      try {
        const loadedRequests = await getHelpRequests();

        if (!isCancelled) setRequests(loadedRequests);
      } catch (requestError) {
        if (!isCancelled) {
          setError(
            getApiErrorMessage(requestError, "Не удалось загрузить заявки"),
          );
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    void load();

    return () => {
      isCancelled = true;
    };
  }, []);

  const myRequests = requests.filter(
    (request) => request.author.id === user?.id,
  );
  const searchRequests = requests.filter(
    (request) => request.author.id !== user?.id,
  );
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredRequests = searchRequests.filter(
    ({ title, industry, description, author }) =>
      !normalizedQuery ||
      title.toLowerCase().includes(normalizedQuery) ||
      (industry?.name.toLowerCase().includes(normalizedQuery) ?? false) ||
      description.toLowerCase().includes(normalizedQuery) ||
      formatPersonName(author.name, author.last_name)
        .toLowerCase()
        .includes(normalizedQuery),
  );

  const handleSectionChange = (section: RequestsSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleWriteToAuthor = (request: HelpRequest) => {
    navigate(ROUTES.messenger, {
      state: {
        draftMentor: {
          id: request.author.id,
          name: getAuthorName(request),
        },
      },
    });
  };

  const handleDelete = (requestId: number) => {
    setConfirmAction({ type: "delete", requestId });
  };

  const handleClose = (requestId: number) => {
    setConfirmAction({ type: "close", requestId });
  };

  const handleConfirmAction = async () => {
    if (!confirmAction || isActionPending) return;

    const { type, requestId } = confirmAction;

    setIsActionPending(true);

    try {
      if (type === "delete") {
        await deleteHelpRequest(requestId);
        setRequests((prev) =>
          prev.filter((request) => request.id !== requestId),
        );
        toast.success("Заявка удалена");
      } else {
        const updated = await updateHelpRequest(requestId, {
          status: "closed",
        });

        setRequests((prev) =>
          prev.map((request) =>
            request.id === updated.id ? updated : request,
          ),
        );
        toast.success("Заявка закрыта");
      }

      setConfirmAction(null);
    } catch (requestError) {
      toast.error(
        getApiErrorMessage(
          requestError,
          type === "delete"
            ? "Не удалось удалить заявку"
            : "Не удалось закрыть заявку",
        ),
      );
    } finally {
      setIsActionPending(false);
    }
  };

  return (
    <>
      <SidebarPageLayout
        ariaLabel="Разделы заявок"
        navAriaLabel="Навигация по заявкам"
        items={menuItems}
        activeId={activeSection}
        hideMenu={!canSearchRequests}
        onSelect={handleSectionChange}
      >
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

            {isLoading ? (
              <section className="requests-page__empty">
                <DescriptionElem className="requests-page__empty-text">
                  Загрузка заявок…
                </DescriptionElem>
              </section>
            ) : error ? (
              <section className="requests-page__empty">
                <DescriptionElem className="requests-page__empty-text">
                  {error}
                </DescriptionElem>
              </section>
            ) : activeSection === "my" ? (
              myRequests.length === 0 ? (
                <section className="requests-page__empty">
                  <TitleElem level={2} className="requests-page__empty-title">
                    Заявок пока нет
                  </TitleElem>
                  <DescriptionElem className="requests-page__empty-text">
                    Создайте заявку — менторы с подходящим опытом смогут
                    откликнуться на вашу задачу.
                  </DescriptionElem>
                </section>
              ) : (
                <div className="request-card-list">
                  {myRequests.map((request) => (
                    <RequestCard
                      key={request.id}
                      request={request}
                      variant="my"
                      onEdit={(requestId) =>
                        navigate(ROUTES.editRequest(String(requestId)))
                      }
                      onDelete={(requestId) => void handleDelete(requestId)}
                      onClose={(requestId) => void handleClose(requestId)}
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
                    placeholder="Поиск по названию, отрасли или автору"
                    aria-label="Поиск заявок"
                  />
                </label>

                {searchRequests.length === 0 ? (
                  <section className="requests-page__empty">
                    <TitleElem level={2} className="requests-page__empty-title">
                      Заявок пока нет
                    </TitleElem>
                    <DescriptionElem className="requests-page__empty-text">
                      Здесь появятся открытые заявки других пользователей.
                    </DescriptionElem>
                  </section>
                ) : filteredRequests.length === 0 ? (
                  <section className="requests-page__empty">
                    <TitleElem level={2} className="requests-page__empty-title">
                      Заявки не найдены
                    </TitleElem>
                    <DescriptionElem className="requests-page__empty-text">
                      Попробуйте изменить поисковый запрос.
                    </DescriptionElem>
                  </section>
                ) : (
                  <div className="request-card-list">
                    {filteredRequests.map((request) => (
                      <RequestCard
                        key={request.id}
                        request={request}
                        variant="search"
                        onWrite={handleWriteToAuthor}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </SidebarPageLayout>

      {confirmAction && (
        <ConfirmModal
          title={
            confirmAction.type === "delete"
              ? "Удалить заявку?"
              : "Закрыть заявку?"
          }
          description={
            confirmAction.type === "delete"
              ? "Заявка будет удалена без возможности восстановления."
              : "Повторно открыть заявку нельзя."
          }
          confirmLabel={
            confirmAction.type === "delete" ? "Удалить" : "Закрыть заявку"
          }
          pendingLabel={
            confirmAction.type === "delete" ? "Удаление..." : "Закрываем..."
          }
          tone={confirmAction.type === "delete" ? "danger" : "primary"}
          isSubmitting={isActionPending}
          onClose={() => {
            if (!isActionPending) setConfirmAction(null);
          }}
          onConfirm={() => void handleConfirmAction()}
        />
      )}
    </>
  );
};
