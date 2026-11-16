import { useEffect, useState } from "react";
import { RiCalendarLine, RiFileList3Line } from "react-icons/ri";
import { toast } from "sonner";

import "./ConsultationOffersPage.scss";
import { getApiErrorMessage } from "../../api/apiErrorMessage";
import {
  getConsultationOffers,
  type ConsultationOffer,
  type ConsultationOfferStatus,
} from "../../api/consultationOffers";
import {
  getConsultations,
  cancelConsultation,
  conductConsultation,
  confirmConsultation,
  type Consultation,
  type ConsultationStatus,
} from "../../api/consultations";
import { getUserProfile, type PublicProfile } from "../../api/profile";
import { SidebarMenu } from "../../components/SidebarMenu/SidebarMenu";
import type { SidebarMenuItem } from "../../components/SidebarMenu/types";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/TextElem/Title/TitleElem";
import { useAuth } from "../../hooks/useAuth";
import { UserRole } from "../../types/user";
import { formatDateTime } from "../../utils/formatters";
import "../ProfilePage/ProfilePage.scss";

const OFFER_STATUS_LABELS: Record<ConsultationOfferStatus, string> = {
  pending: "Ожидает ответа",
  accepted: "Принято",
  rejected: "Отклонено",
};

const CONSULTATION_STATUS_LABELS: Record<ConsultationStatus, string> = {
  active: "Активна",
  completed: "Выполнена",
  cancelled: "Отменена",
  rejected: "Отклонена",
};

type OfferTab = "sent" | "received";
type PageSection = "offers" | "consultations";
type OfferStatusFilter = "all" | ConsultationOfferStatus;
type ConsultationStatusFilter = "all" | ConsultationStatus;

const MENU_ITEMS: SidebarMenuItem<PageSection>[] = [
  {
    id: "consultations",
    label: "Консультации",
    icon: RiCalendarLine,
  },
  {
    id: "offers",
    label: "Предложения",
    icon: RiFileList3Line,
  },
];

const getInitials = (name: string, lastName: string) =>
  `${name.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

const getCounterpartId = (offer: ConsultationOffer, userId?: number) =>
  offer.mentor_id === userId ? offer.mentee_id : offer.mentor_id;

export const ConsultationOffersPage = () => {
  const { user } = useAuth();
  const isMentor = user?.role === UserRole.MENTOR;
  const [activeTab, setActiveTab] = useState<OfferTab>(() =>
    isMentor ? "sent" : "received",
  );
  const [activeSection, setActiveSection] =
    useState<PageSection>("consultations");
  const [offerStatusFilter, setOfferStatusFilter] =
    useState<OfferStatusFilter>("all");
  const [consultationStatusFilter, setConsultationStatusFilter] =
    useState<ConsultationStatusFilter>("all");
  const [offers, setOffers] = useState<ConsultationOffer[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [profiles, setProfiles] = useState<Record<number, PublicProfile>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<number | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const loadData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const [offerItems, consultationItems] = await Promise.all([
          getConsultationOffers(),
          getConsultations(),
        ]);

        if (isCancelled) return;

        const userIds = [
          ...new Set([
            ...offerItems.flatMap((offer) => [
              offer.mentor_id,
              offer.mentee_id,
            ]),
            ...consultationItems.flatMap((consultation) => [
              consultation.offer.mentor_id,
              consultation.offer.mentee_id,
            ]),
          ]),
        ];
        const loadedProfiles = await Promise.all(
          userIds.map(async (id) => {
            try {
              return await getUserProfile(id);
            } catch {
              return null;
            }
          }),
        );

        if (isCancelled) return;

        setOffers(offerItems);
        setConsultations(consultationItems);
        setProfiles(
          loadedProfiles.reduce<Record<number, PublicProfile>>(
            (acc, profile) => {
              if (profile) acc[profile.id] = profile;
              return acc;
            },
            {},
          ),
        );
      } catch (requestError) {
        if (!isCancelled) {
          setError(
            getApiErrorMessage(
              requestError,
              "Не удалось загрузить предложения и консультации",
            ),
          );
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    void loadData();

    return () => {
      isCancelled = true;
    };
  }, []);

  const sentOffers = offers.filter((offer) => offer.mentor_id === user?.id);
  const receivedOffers = offers.filter((offer) => offer.mentee_id === user?.id);
  const directionOffers =
    isMentor && activeTab === "sent" ? sentOffers : receivedOffers;
  const visibleOffers =
    offerStatusFilter === "all"
      ? directionOffers
      : directionOffers.filter((offer) => offer.status === offerStatusFilter);
  const ownConsultations = consultations.filter(
    (consultation) =>
      consultation.offer.mentor_id === user?.id ||
      consultation.offer.mentee_id === user?.id,
  );
  const visibleConsultations =
    consultationStatusFilter === "all"
      ? ownConsultations
      : ownConsultations.filter(
          (consultation) => consultation.status === consultationStatusFilter,
        );

  const updateConsultation = (updated: Consultation) => {
    setConsultations((prev) =>
      prev.map((consultation) =>
        consultation.id === updated.id ? updated : consultation,
      ),
    );
  };

  const runConsultationAction = async (
    id: number,
    action: () => Promise<Consultation>,
    successMessage: string,
  ) => {
    setActionId(id);

    try {
      updateConsultation(await action());
      toast.success(successMessage);
    } catch (requestError) {
      toast.error(
        getApiErrorMessage(requestError, "Не удалось изменить консультацию"),
      );
    } finally {
      setActionId(null);
    }
  };

  const handleConduct = (consultation: Consultation) =>
    runConsultationAction(
      consultation.id,
      () => conductConsultation(consultation.id),
      "Консультация отмечена как проведённая",
    );

  const handleConfirm = (consultation: Consultation) =>
    runConsultationAction(
      consultation.id,
      () => confirmConsultation(consultation.id),
      "Завершение консультации подтверждено",
    );

  const handleCancel = (consultation: Consultation) => {
    const reason = window.prompt("Укажите причину отмены консультации");

    if (!reason?.trim()) return;

    void runConsultationAction(
      consultation.id,
      () => cancelConsultation(consultation.id, reason.trim()),
      "Консультация отменена",
    );
  };

  const renderPerson = (counterpartId: number) => {
    const counterpart = profiles[counterpartId];
    const counterpartName = counterpart
      ? [counterpart.name, counterpart.last_name].filter(Boolean).join(" ")
      : `Пользователь #${counterpartId}`;

    return (
      <div className="consultation-offers__person">
        <span className="consultation-offers__avatar" aria-hidden="true">
          {counterpart?.avatar_url ? (
            <img
              className="consultation-offers__avatar-image"
              src={counterpart.avatar_url}
              alt=""
            />
          ) : (
            getInitials(counterpart?.name ?? "П", counterpart?.last_name ?? "")
          )}
        </span>
        <span className="consultation-offers__person-name">
          {counterpartName}
        </span>
      </div>
    );
  };

  return (
    <div className="profile">
      <div className="container">
        <div className="profile__layout">
          <SidebarMenu
            ariaLabel="Разделы предложений и консультаций"
            navAriaLabel="Навигация по предложениям и консультациям"
            items={MENU_ITEMS}
            activeId={activeSection}
            onSelect={setActiveSection}
          />

          <div className="profile__main">
            <section className="consultation-offers">
              <div className="consultation-offers__head">
                <TitleElem level={1} className="consultation-offers__title">
                  Консультации и предложения
                </TitleElem>
              </div>

              <div className="consultation-offers__toolbar">
                <label className="consultation-offers__filter">
                  <span>Статус</span>
                  {activeSection === "offers" ? (
                    <select
                      value={offerStatusFilter}
                      onChange={(event) =>
                        setOfferStatusFilter(
                          event.target.value as OfferStatusFilter,
                        )
                      }
                    >
                      <option value="all">Все</option>
                      <option value="pending">Ожидает ответа</option>
                      <option value="accepted">Принято</option>
                      <option value="rejected">Отклонено</option>
                    </select>
                  ) : (
                    <select
                      value={consultationStatusFilter}
                      onChange={(event) =>
                        setConsultationStatusFilter(
                          event.target.value as ConsultationStatusFilter,
                        )
                      }
                    >
                      <option value="all">Все</option>
                      <option value="active">Активна</option>
                      <option value="completed">Выполнена</option>
                      <option value="cancelled">Отменена</option>
                      <option value="rejected">Отклонена</option>
                    </select>
                  )}
                </label>
              </div>

              {activeSection === "offers" && isMentor && (
                <div
                  className="consultation-offers__tabs"
                  role="tablist"
                  aria-label="Направление предложений"
                >
                  <button
                    type="button"
                    className={`consultation-offers__tab${
                      activeTab === "sent"
                        ? " consultation-offers__tab--active"
                        : ""
                    }`}
                    role="tab"
                    aria-selected={activeTab === "sent"}
                    onClick={() => setActiveTab("sent")}
                  >
                    Исходящие
                    <span className="consultation-offers__tab-count">
                      {sentOffers.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`consultation-offers__tab${
                      activeTab === "received"
                        ? " consultation-offers__tab--active"
                        : ""
                    }`}
                    role="tab"
                    aria-selected={activeTab === "received"}
                    onClick={() => setActiveTab("received")}
                  >
                    Входящие
                    <span className="consultation-offers__tab-count">
                      {receivedOffers.length}
                    </span>
                  </button>
                </div>
              )}

              {isLoading ? (
                <DescriptionElem className="consultation-offers__state">
                  Загрузка…
                </DescriptionElem>
              ) : error ? (
                <DescriptionElem className="consultation-offers__state">
                  {error}
                </DescriptionElem>
              ) : activeSection === "offers" ? (
                visibleOffers.length === 0 ? (
                  <DescriptionElem className="consultation-offers__state">
                    {activeTab === "sent"
                      ? "Исходящих предложений пока нет."
                      : "Входящих предложений пока нет."}
                  </DescriptionElem>
                ) : (
                  <div className="consultation-offers__list">
                    {visibleOffers.map((offer) => {
                      const counterpartId =
                        activeTab === "sent"
                          ? offer.mentee_id
                          : offer.mentor_id;

                      return (
                        <article
                          className="consultation-offers__card"
                          key={offer.id}
                        >
                          <div className="consultation-offers__card-head">
                            {renderPerson(counterpartId)}
                            <span
                              className={`consultation-offers__status consultation-offers__status--${offer.status}`}
                            >
                              {OFFER_STATUS_LABELS[offer.status]}
                            </span>
                          </div>

                          <h2 className="consultation-offers__card-title">
                            {offer.title}
                          </h2>

                          <p className="consultation-offers__description">
                            {offer.description}
                          </p>

                          <dl className="consultation-offers__meta">
                            <div>
                              <dt>Начало</dt>
                              <dd>{formatDateTime(offer.starts_at)}</dd>
                            </div>
                            <div>
                              <dt>Длительность</dt>
                              <dd>{offer.duration_minutes} мин</dd>
                            </div>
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
                        </article>
                      );
                    })}
                  </div>
                )
              ) : visibleConsultations.length === 0 ? (
                <DescriptionElem className="consultation-offers__state">
                  Консультаций пока нет.
                </DescriptionElem>
              ) : (
                <div className="consultation-offers__list">
                  {visibleConsultations.map((consultation) => {
                    const counterpartId = getCounterpartId(
                      consultation.offer,
                      user?.id,
                    );
                    const isMentorSide =
                      consultation.offer.mentor_id === user?.id;
                    const canConduct =
                      isMentorSide &&
                      consultation.status === "active" &&
                      !consultation.isAwaitingConfirmation;
                    const canConfirm =
                      !isMentorSide &&
                      consultation.status === "active" &&
                      consultation.isAwaitingConfirmation;
                    const canCancel =
                      consultation.status === "active" &&
                      !consultation.isAwaitingConfirmation;

                    return (
                      <article
                        className="consultation-offers__card"
                        key={consultation.id}
                      >
                        <div className="consultation-offers__card-head">
                          {renderPerson(counterpartId)}
                          <span
                            className={`consultation-offers__status consultation-offers__status--${consultation.status}`}
                          >
                            {CONSULTATION_STATUS_LABELS[consultation.status]}
                          </span>
                        </div>

                        <h2 className="consultation-offers__card-title">
                          {consultation.offer.title}
                        </h2>

                        <p className="consultation-offers__description">
                          {consultation.offer.description}
                        </p>

                        <dl className="consultation-offers__meta">
                          <div>
                            <dt>Начало</dt>
                            <dd>
                              {formatDateTime(consultation.offer.starts_at)}
                            </dd>
                          </div>
                          <div>
                            <dt>Длительность</dt>
                            <dd>{consultation.offer.duration_minutes} мин</dd>
                          </div>
                          <div>
                            <dt>Создано</dt>
                            <dd>{formatDateTime(consultation.created_at)}</dd>
                          </div>
                          {consultation.completed_at && (
                            <div>
                              <dt>Выполнена</dt>
                              <dd>
                                {formatDateTime(consultation.completed_at)}
                              </dd>
                            </div>
                          )}
                          {consultation.awaiting_since && (
                            <div>
                              <dt>Ожидает с</dt>
                              <dd>
                                {formatDateTime(consultation.awaiting_since)}
                              </dd>
                            </div>
                          )}
                          {consultation.cancellation_reason && (
                            <div>
                              <dt>Причина отмены</dt>
                              <dd>{consultation.cancellation_reason}</dd>
                            </div>
                          )}
                        </dl>

                        {(canConduct || canConfirm || canCancel) && (
                          <div className="consultation-offers__actions">
                            {canConduct && (
                              <button
                                type="button"
                                className="consultation-offers__action consultation-offers__action--primary"
                                onClick={() => void handleConduct(consultation)}
                                disabled={actionId === consultation.id}
                              >
                                Отметить проведённой
                              </button>
                            )}
                            {canConfirm && (
                              <button
                                type="button"
                                className="consultation-offers__action consultation-offers__action--primary"
                                onClick={() => void handleConfirm(consultation)}
                                disabled={actionId === consultation.id}
                              >
                                Подтвердить завершение
                              </button>
                            )}
                            {canCancel && (
                              <button
                                type="button"
                                className="consultation-offers__action consultation-offers__action--danger"
                                onClick={() => handleCancel(consultation)}
                                disabled={actionId === consultation.id}
                              >
                                Отменить
                              </button>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
