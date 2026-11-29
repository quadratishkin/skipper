import { useEffect, useRef, useState } from "react";
import { RiAlertLine, RiSearchLine, RiUserLine } from "react-icons/ri";
import { toast } from "sonner";

import { AdminApplicationDetails } from "./components/AdminApplicationDetails";
import { AdminRejectModal } from "./components/AdminRejectModal";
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
  type AdminMentorApplicationAuthor,
  type MentorApplication,
} from "../../api/mentorApplications";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { formatDate } from "../../utils/formatters";

const getInitials = (author: AdminMentorApplicationAuthor): string =>
  `${author.name.charAt(0)}${author.last_name.charAt(0)}`.toUpperCase();

type AdminPageProps = {
  section: AdminSection;
};

export const AdminPage = ({ section }: AdminPageProps) => {
  const [cards, setCards] = useState<AdminMentorApplicationCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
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
  const [ownedSkillsByApplication, setOwnedSkillsByApplication] = useState<
    Record<number, number[]>
  >({});
  const [reloadKey, setReloadKey] = useState(0);
  const detailsRequestRef = useRef(0);

  const selectedCardId = selectedCard?.id;

  useEffect(() => {
    if (selectedCardId === undefined) return;

    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [selectedCardId]);

  useEffect(() => {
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
  }, [reloadKey]);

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

  const handleToggleSkill = (
    applicationId: number,
    skillId: number,
    allSkillIds: number[],
  ) => {
    setOwnedSkillsByApplication((prev) => {
      const current = new Set(prev[applicationId] ?? allSkillIds);

      if (current.has(skillId)) {
        current.delete(skillId);
      } else {
        current.add(skillId);
      }

      return { ...prev, [applicationId]: [...current] };
    });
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
  const visibleCards = [...cards]
    .filter((card) => card.status === "new" || card.status === "pending")
    .filter(
      (card) =>
        !normalizedSearchQuery ||
        card.industry.name.toLowerCase().includes(normalizedSearchQuery),
    )
    .sort(
      (first, second) =>
        new Date(second.created_at).getTime() -
        new Date(first.created_at).getTime(),
    );
  const sectionTitle =
    section === "applications" ? "Заявки на менторство" : "Жалобы";

  return (
    <div className="profile">
      <div className="container">
        <section className="admin">
          <div className="admin__head">
            <TitleElem level={1} className="admin__title">
              {sectionTitle}
            </TitleElem>

            {section === "applications" && !selectedCard && (
              <label className="admin__search">
                <RiSearchLine
                  className="admin__search-icon"
                  size={18}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  className="admin__search-input"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Поиск по отрасли"
                  aria-label="Поиск заявок по названию отрасли"
                />
              </label>
            )}
          </div>

          {section === "complaints" ? (
            <div className="admin__empty">
              <RiAlertLine size={32} aria-hidden="true" />
              <h2>Жалобы</h2>
              <DescriptionElem>
                Раздел пока пуст. Здесь будут жалобы пользователей.
              </DescriptionElem>
            </div>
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
                ownedSkillIds={
                  new Set(
                    ownedSkillsByApplication[application.id] ??
                      application.skills.map((skill) => skill.id),
                  )
                }
                isSubmitting={action !== null}
                onBack={closeDetails}
                onToggleSkill={(skillId) =>
                  handleToggleSkill(
                    application.id,
                    skillId,
                    application.skills.map((skill) => skill.id),
                  )
                }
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
              <h2>
                {normalizedSearchQuery
                  ? "Ничего не найдено"
                  : "Заявок пока нет"}
              </h2>
              <DescriptionElem>
                {normalizedSearchQuery
                  ? "Попробуйте изменить название отрасли."
                  : "Новые заявки появятся здесь."}
              </DescriptionElem>
            </div>
          ) : (
            <div className="admin__list">
              {visibleCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  className="admin-card"
                  aria-label={`Открыть заявку: ${[
                    card.author.name,
                    card.author.last_name,
                  ]
                    .filter(Boolean)
                    .join(" ")}, ${card.industry.name}`}
                  onClick={() => void openApplication(card)}
                >
                  <div className="admin-card__head">
                    <span className="admin-card__avatar" aria-hidden="true">
                      {card.author.avatar_url ? (
                        <img
                          className="admin-card__avatar-image"
                          src={card.author.avatar_url}
                          alt=""
                        />
                      ) : card.author.name && card.author.last_name ? (
                        getInitials(card.author)
                      ) : (
                        <RiUserLine size={22} aria-hidden="true" />
                      )}
                    </span>

                    <div className="admin-card__author">
                      <span className="admin-card__name">
                        {[card.author.name, card.author.last_name]
                          .filter(Boolean)
                          .join(" ")}
                      </span>
                      <span className="admin-card__date">
                        {formatDate(card.created_at)}
                      </span>
                    </div>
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
