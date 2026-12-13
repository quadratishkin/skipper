import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { AdminApplicationDetails } from "./components/AdminApplicationDetails";
import { AdminRejectModal } from "./components/AdminRejectModal";
import { AdminReportsPanel } from "./components/AdminReportsPanel";
import type { AdminSection } from "./consts";
import "./AdminPage.scss";
import { getApiErrorMessage } from "../../api/apiErrorMessage";
import {
  approveMentorApplication,
  getAdminMentorApplicationErrorMessage,
  getAdminMentorApplications,
  getMentorApplication,
  rejectMentorApplication,
  startMentorApplicationReview,
  type AdminMentorApplicationCard,
  type MentorApplication,
  type MentorApplicationStatus,
} from "../../api/mentorApplications";
import { Avatar } from "../../components/ui/Avatar/Avatar";
import { MentorApplicationStatusBadge } from "../../components/ui/MentorApplicationStatusBadge/MentorApplicationStatusBadge";
import { SearchInput } from "../../components/ui/SearchInput/SearchInput";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { formatDate, formatPersonName } from "../../utils/formatters";

type AdminPageProps = {
  section: AdminSection;
};

type ApplicationStatusFilter =
  "active" | "all" | "new" | "pending" | "approved" | "rejected";

const APPLICATION_STATUS_OPTIONS: {
  value: ApplicationStatusFilter;
  label: string;
}[] = [
  { value: "active", label: "Активные" },
  { value: "all", label: "Все" },
  { value: "new", label: "Новые" },
  { value: "pending", label: "На рассмотрении" },
  { value: "approved", label: "Принятые" },
  { value: "rejected", label: "Отклонённые" },
];

export const AdminPage = ({ section }: AdminPageProps) => {
  const [cards, setCards] = useState<AdminMentorApplicationCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<ApplicationStatusFilter>("active");
  const [selectedCard, setSelectedCard] =
    useState<AdminMentorApplicationCard | null>(null);
  const [application, setApplication] = useState<MentorApplication | null>(
    null,
  );
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [action, setAction] = useState<
    "start-review" | "approve" | "reject" | null
  >(null);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const detailsRequestRef = useRef(0);

  const selectedCardId = selectedCard?.id;

  useEffect(() => {
    if (selectedCardId === undefined) return;

    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [selectedCardId]);

  useEffect(() => {
    if (section !== "applications") return;

    let isCancelled = false;

    const loadApplications = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const items = await getAdminMentorApplications();

        if (!isCancelled) {
          setCards(items);
        }
      } catch (error) {
        if (!isCancelled) {
          setLoadError(
            getApiErrorMessage(error, "Не удалось загрузить заявки."),
          );
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    void loadApplications();

    return () => {
      isCancelled = true;
    };
  }, [reloadKey, section]);

  const closeDetails = () => {
    detailsRequestRef.current += 1;
    setSelectedCard(null);
    setApplication(null);
    setDetailsError(null);
    setIsDetailsLoading(false);
    setIsRejectOpen(false);
  };

  const openApplication = async (card: AdminMentorApplicationCard) => {
    const requestId = detailsRequestRef.current + 1;

    detailsRequestRef.current = requestId;
    setSelectedCard(card);
    setApplication(null);
    setDetailsError(null);
    setIsDetailsLoading(true);

    try {
      const item = await getMentorApplication(card.id);

      if (detailsRequestRef.current !== requestId) return;

      setApplication(item);
    } catch (error) {
      if (detailsRequestRef.current !== requestId) return;

      setDetailsError(
        getApiErrorMessage(error, "Не удалось загрузить заявку."),
      );
    } finally {
      if (detailsRequestRef.current === requestId) {
        setIsDetailsLoading(false);
      }
    }
  };

  const updateApplication = (updated: MentorApplication) => {
    setApplication(updated);
    setCards((prev) =>
      prev.map((card) =>
        card.id === updated.id
          ? {
              ...card,
              status: updated.status,
              skills: updated.skills,
              reviewer_id: updated.reviewer_id ?? null,
              reviewed_at: updated.reviewed_at ?? null,
            }
          : card,
      ),
    );
    setSelectedCard((prev) =>
      prev && prev.id === updated.id
        ? {
            ...prev,
            status: updated.status,
            skills: updated.skills,
            reviewer_id: updated.reviewer_id ?? null,
            reviewed_at: updated.reviewed_at ?? null,
          }
        : prev,
    );
  };

  const handleStartReview = async () => {
    if (!application || action !== null) return;

    setAction("start-review");

    try {
      const updated = await startMentorApplicationReview(application.id);
      updateApplication(updated);
      toast.success("Заявка взята на рассмотрение");
    } catch (error) {
      toast.error(
        getAdminMentorApplicationErrorMessage(
          error,
          "Не удалось взять заявку на рассмотрение.",
        ),
      );
    } finally {
      setAction(null);
    }
  };

  const handleApprove = async () => {
    if (!application || action !== null) return;

    setAction("approve");

    try {
      const updated = await approveMentorApplication(application.id);
      updateApplication(updated);
      toast.success("Заявка одобрена");
    } catch (error) {
      toast.error(
        getAdminMentorApplicationErrorMessage(
          error,
          "Не удалось одобрить заявку.",
        ),
      );
    } finally {
      setAction(null);
    }
  };

  const handleReject = async (comment: string) => {
    if (!application || action !== null) return;

    setAction("reject");

    try {
      const updated = await rejectMentorApplication(application.id, comment);
      updateApplication(updated);
      setIsRejectOpen(false);
      toast.success("Заявка отклонена");
    } catch (error) {
      toast.error(
        getAdminMentorApplicationErrorMessage(
          error,
          "Не удалось отклонить заявку.",
        ),
      );
    } finally {
      setAction(null);
    }
  };

  const normalizedSearchQuery = searchQuery.trim().toLowerCase();
  const isUserIdSearch = /^\d+$/.test(normalizedSearchQuery);
  const matchesStatusFilter = (status: MentorApplicationStatus) => {
    if (statusFilter === "active") {
      return status === "new" || status === "pending";
    }

    if (statusFilter === "all") return true;

    return status === statusFilter;
  };
  const visibleCards = [...cards]
    .filter((card) => matchesStatusFilter(card.status))
    .filter((card) => {
      if (!normalizedSearchQuery) return true;

      if (isUserIdSearch) {
        return String(card.author.id).includes(normalizedSearchQuery);
      }

      return card.industry.name.toLowerCase().includes(normalizedSearchQuery);
    })
    .sort(
      (first, second) =>
        new Date(second.created_at).getTime() -
        new Date(first.created_at).getTime(),
    );
  const sectionTitle =
    section === "applications" ? "Заявки на менторство" : "Обращения";
  const hasSearchQuery = normalizedSearchQuery.length > 0;
  const emptyTitle = hasSearchQuery
    ? "Ничего не найдено"
    : statusFilter === "active"
      ? "Заявок пока нет"
      : "Нет заявок с таким статусом";
  const emptyDescription = hasSearchQuery
    ? "Попробуйте изменить отрасль, ID пользователя или статус."
    : statusFilter === "active"
      ? "Новые заявки появятся здесь."
      : "Попробуйте выбрать другой статус.";

  return (
    <div className="profile">
      <div className="container">
        <section className="admin">
          <div className="admin__head">
            <TitleElem level={1} className="admin__title">
              {sectionTitle}
            </TitleElem>
          </div>

          {section === "applications" && !selectedCard && (
            <div className="admin__toolbar">
              <SearchInput
                className="admin__search"
                size="sm"
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Отрасль или ID пользователя"
                ariaLabel="Поиск заявок по отрасли или ID пользователя"
              />

              <label className="admin__filter">
                <span>Статус</span>
                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as ApplicationStatusFilter,
                    )
                  }
                >
                  {APPLICATION_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          {section === "reports" ? (
            <AdminReportsPanel />
          ) : selectedCard ? (
            isDetailsLoading ? (
              <DescriptionElem className="admin__state">
                Загрузка заявки…
              </DescriptionElem>
            ) : detailsError ? (
              <div className="admin__state">
                <DescriptionElem>{detailsError}</DescriptionElem>
                <div className="admin__state-actions">
                  <button
                    type="button"
                    className="admin__link-button"
                    onClick={() => void openApplication(selectedCard)}
                  >
                    Повторить
                  </button>
                  <button
                    type="button"
                    className="admin__link-button"
                    onClick={closeDetails}
                  >
                    К заявкам
                  </button>
                </div>
              </div>
            ) : application ? (
              <AdminApplicationDetails
                key={application.id}
                application={application}
                card={selectedCard}
                isSubmitting={action !== null}
                onBack={closeDetails}
                onStartReview={() => void handleStartReview()}
                onApprove={() => void handleApprove()}
                onReject={() => setIsRejectOpen(true)}
              />
            ) : null
          ) : isLoading ? (
            <DescriptionElem className="admin__state">
              Загрузка заявок…
            </DescriptionElem>
          ) : loadError ? (
            <div className="admin__state">
              <DescriptionElem>{loadError}</DescriptionElem>
              <button
                type="button"
                className="admin__link-button"
                onClick={() => setReloadKey((prev) => prev + 1)}
              >
                Повторить
              </button>
            </div>
          ) : visibleCards.length === 0 ? (
            <div className="admin__empty">
              <h2>{emptyTitle}</h2>
              <DescriptionElem>{emptyDescription}</DescriptionElem>
            </div>
          ) : (
            <div className="admin__list">
              {visibleCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  className="admin-card"
                  aria-label={`Открыть заявку: ${formatPersonName(
                    card.author.name,
                    card.author.last_name,
                  )}, ${card.industry.name}`}
                  onClick={() => void openApplication(card)}
                >
                  <div className="admin-card__head">
                    <Avatar
                      src={card.author.avatar_url}
                      name={card.author.name}
                      lastName={card.author.last_name}
                      size={42}
                      color="outlined"
                    />

                    <div className="admin-card__author">
                      <span className="admin-card__name">
                        {formatPersonName(
                          card.author.name,
                          card.author.last_name,
                        )}
                      </span>
                      <span className="admin-card__date">
                        ID {card.author.id} · {formatDate(card.created_at)}
                      </span>
                    </div>

                    <MentorApplicationStatusBadge
                      status={card.status}
                      size="sm"
                      className="admin-card__status"
                    />
                  </div>

                  <p className="admin-card__industry">{card.industry.name}</p>

                  <div className="admin-card__skills">
                    {card.skills.slice(0, 4).map((skill) => (
                      <span className="admin-card__skill" key={skill.id}>
                        {skill.name}
                      </span>
                    ))}
                    {card.skills.length > 4 && (
                      <span className="admin-card__skill admin-card__skill--more">
                        +{card.skills.length - 4}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {isRejectOpen && application && (
        <AdminRejectModal
          isSubmitting={action === "reject"}
          onClose={() => setIsRejectOpen(false)}
          onConfirm={(comment) => void handleReject(comment)}
        />
      )}
    </div>
  );
};
