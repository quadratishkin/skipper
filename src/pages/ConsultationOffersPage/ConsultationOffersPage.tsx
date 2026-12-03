import { useEffect, useState } from "react";
import {
  RiCalendarLine,
  RiFileList3Line,
  RiInboxArchiveLine,
  RiSendPlaneLine,
  RiUserReceived2Line,
  RiUserStarLine,
} from "react-icons/ri";
import { useSearchParams } from "react-router";
import { toast } from "sonner";

import "./ConsultationOffersPage.scss";
import { ConsultationCard } from "./components/ConsultationCard";
import { ConsultationReasonModal } from "./components/ConsultationReasonModal";
import { OfferCard } from "./components/OfferCard";
import { ReviewModal } from "./components/ReviewModal";
import { ApiError } from "../../api/ApiError";
import { getApiErrorMessage } from "../../api/apiErrorMessage";
import {
  acceptConsultationOffer,
  getConsultationOfferActionErrorMessage,
  getConsultationOffers,
  rejectConsultationOffer,
  type ConsultationOffer,
} from "../../api/consultationOffers";
import {
  cancelConsultation,
  changeConsultationProgress,
  conductConsultation,
  confirmConsultation,
  disputeConsultation,
  getConsultationActionErrorMessage,
  getConsultations,
  type Consultation,
  type ConsultationStatus,
} from "../../api/consultations";
import { getUserProfile, type PublicProfile } from "../../api/profile";
import {
  createReview,
  getCreateReviewErrorMessage,
  type CreateReviewRequest,
} from "../../api/reviews";
import { SidebarMenu } from "../../components/navigation/SidebarMenu/SidebarMenu";
import type { SidebarMenuItem } from "../../components/navigation/SidebarMenu/types";
import { SubTabsMenu } from "../../components/navigation/SubTabsMenu/SubTabsMenu";
import type { SubTabsMenuItem } from "../../components/navigation/SubTabsMenu/types";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { useAuth } from "../../hooks/useAuth";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { UserRole } from "../../types/user";

type OfferTab = "sent" | "received";
type ConsultationTab = "provided" | "received";
type PageSection = "offers" | "consultations";
type OfferStatusFilter = "all" | "pending" | "rejected";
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

const getCounterpartId = (offer: ConsultationOffer, userId?: number) =>
  offer.mentor_id === userId ? offer.mentee_id : offer.mentor_id;

export const ConsultationOffersPage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const targetConsultationId = Number(searchParams.get("consultation") ?? 0);
  const isCompactTabs = useMediaQuery("(max-width: 600px)");
  const isMentor = user?.role === UserRole.MENTOR;
  const [activeTab, setActiveTab] = useState<OfferTab>(() =>
    isMentor ? "sent" : "received",
  );
  const [activeConsultationTab, setActiveConsultationTab] =
    useState<ConsultationTab>(() => (isMentor ? "provided" : "received"));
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
  const [offerActionId, setOfferActionId] = useState<number | null>(null);
  const [reasonTarget, setReasonTarget] = useState<{
    consultation: Consultation;
    mode: "cancel" | "dispute";
  } | null>(null);
  const [reviewTarget, setReviewTarget] = useState<Consultation | null>(null);
  const [reviewedConsultationIds, setReviewedConsultationIds] = useState<
    Set<number>
  >(() => new Set());
  const [isReviewing, setIsReviewing] = useState(false);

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

        if (
          Number.isInteger(targetConsultationId) &&
          targetConsultationId > 0
        ) {
          const targetConsultation = consultationItems.find(
            (consultation) => consultation.id === targetConsultationId,
          );

          if (targetConsultation) {
            setActiveSection("consultations");
            setConsultationStatusFilter("all");

            if (isMentor) {
              setActiveConsultationTab(
                targetConsultation.offer.mentor_id === user?.id
                  ? "provided"
                  : "received",
              );
            }

            window.setTimeout(() => {
              document
                .getElementById(`consultation-${targetConsultation.id}`)
                ?.scrollIntoView({ behavior: "smooth", block: "center" });
            }, 100);
          }
        }
      } catch (requestError) {
        if (!isCancelled) {
          const isNotFound =
            requestError instanceof ApiError &&
            (requestError.code === "not_found" ||
              requestError.message.toLowerCase() === "not found");

          if (isNotFound) {
            setOffers([]);
            setConsultations([]);
            setError(null);
          } else {
            setError(
              getApiErrorMessage(
                requestError,
                "Не удалось загрузить консультации и предложения. Попробуйте позже.",
              ),
            );
          }
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    void loadData();

    return () => {
      isCancelled = true;
    };
  }, [isMentor, targetConsultationId, user?.id]);

  const activeOffers = offers.filter((offer) => offer.status !== "accepted");
  const sentOffers = activeOffers.filter(
    (offer) => offer.mentor_id === user?.id,
  );
  const receivedOffers = activeOffers.filter(
    (offer) => offer.mentee_id === user?.id,
  );
  const directionItems: SubTabsMenuItem<OfferTab>[] = [
    {
      id: "sent",
      label: "Исходящие",
      icon: RiSendPlaneLine,
      count: sentOffers.length,
    },
    {
      id: "received",
      label: "Входящие",
      icon: RiInboxArchiveLine,
      count: receivedOffers.length,
    },
  ];
  const directionOffers =
    isMentor && activeTab === "sent" ? sentOffers : receivedOffers;
  const visibleOffers =
    offerStatusFilter === "all"
      ? directionOffers
      : directionOffers.filter((offer) => offer.status === offerStatusFilter);
  const providedConsultations = consultations.filter(
    (consultation) => consultation.offer.mentor_id === user?.id,
  );
  const receivedConsultations = consultations.filter(
    (consultation) => consultation.offer.mentee_id === user?.id,
  );
  const consultationDirectionItems: SubTabsMenuItem<ConsultationTab>[] = [
    ...(isMentor
      ? [
          {
            id: "provided" as const,
            label: "Я оказываю",
            icon: RiUserStarLine,
            count: providedConsultations.length,
          },
        ]
      : []),
    {
      id: "received",
      label: "Мне оказывают",
      icon: RiUserReceived2Line,
      count: receivedConsultations.length,
    },
  ];
  const effectiveConsultationTab = isMentor
    ? activeConsultationTab
    : "received";
  const directionConsultations =
    effectiveConsultationTab === "provided"
      ? providedConsultations
      : receivedConsultations;
  const visibleConsultations =
    consultationStatusFilter === "all"
      ? directionConsultations
      : directionConsultations.filter(
          (consultation) => consultation.status === consultationStatusFilter,
        );

  const updateConsultation = (updated: Consultation) => {
    setConsultations((prev) =>
      prev.map((consultation) =>
        consultation.id === updated.id ? updated : consultation,
      ),
    );
  };

  const updateOffer = (updated: ConsultationOffer) => {
    setOffers((prev) =>
      prev.map((offer) => (offer.id === updated.id ? updated : offer)),
    );
  };

  const runOfferAction = async (
    offer: ConsultationOffer,
    action: () => Promise<ConsultationOffer>,
    successMessage: string,
    onSuccess?: () => Promise<void>,
  ) => {
    setOfferActionId(offer.id);

    try {
      updateOffer(await action());
      toast.success(successMessage);

      if (onSuccess) {
        void onSuccess().catch(() => undefined);
      }
    } catch (requestError) {
      toast.error(getConsultationOfferActionErrorMessage(requestError));
    } finally {
      setOfferActionId(null);
    }
  };

  const handleAcceptOffer = (offer: ConsultationOffer) => {
    void runOfferAction(
      offer,
      () => acceptConsultationOffer(offer.id),
      "Предложение принято",
      async () => {
        setConsultations(await getConsultations());
      },
    );
  };

  const handleRejectOffer = (offer: ConsultationOffer) => {
    void runOfferAction(
      offer,
      () => rejectConsultationOffer(offer.id),
      "Предложение отклонено",
    );
  };

  const runConsultationAction = async (
    id: number,
    action: () => Promise<Consultation>,
    successMessage: string,
  ): Promise<boolean> => {
    setActionId(id);

    try {
      updateConsultation(await action());
      toast.success(successMessage);
      return true;
    } catch (requestError) {
      toast.error(getConsultationActionErrorMessage(requestError));
      return false;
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

  const handleSessionsChange = (
    consultation: Consultation,
    completedSessions: number,
  ) => {
    const nextCompleted = Math.min(
      consultation.sessions_count,
      Math.max(0, completedSessions),
    );

    if (nextCompleted === consultation.completed_sessions_count) return;

    void runConsultationAction(
      consultation.id,
      () => changeConsultationProgress(consultation.id, nextCompleted),
      "Прогресс консультации обновлён",
    );
  };

  const handleDispute = (consultation: Consultation) => {
    setReasonTarget({ consultation, mode: "dispute" });
  };

  const handleCancel = (consultation: Consultation) => {
    setReasonTarget({ consultation, mode: "cancel" });
  };

  const handleReview = (consultation: Consultation) => {
    setReviewTarget(consultation);
  };

  const handleReviewSubmit = async (rating: number, text: string) => {
    if (!reviewTarget || isReviewing) return;

    setIsReviewing(true);

    const payload: CreateReviewRequest = {
      consultation_id: reviewTarget.id,
      rating,
      text: text || null,
    };

    try {
      await createReview(payload);
      setReviewedConsultationIds((prev) => {
        const next = new Set(prev);
        next.add(reviewTarget.id);
        return next;
      });
      setReviewTarget(null);
      toast.success("Отзыв отправлен");
    } catch (requestError) {
      if (
        requestError instanceof ApiError &&
        requestError.code === "conflict"
      ) {
        setReviewedConsultationIds((prev) => {
          const next = new Set(prev);
          next.add(reviewTarget.id);
          return next;
        });
        setReviewTarget(null);
      }

      toast.error(getCreateReviewErrorMessage(requestError));
    } finally {
      setIsReviewing(false);
    }
  };

  const handleReasonConfirm = async (reason: string) => {
    if (!reasonTarget) return;

    const { consultation, mode } = reasonTarget;
    const isSuccess = await runConsultationAction(
      consultation.id,
      () =>
        mode === "cancel"
          ? cancelConsultation(consultation.id, reason)
          : disputeConsultation(consultation.id, reason),
      mode === "cancel" ? "Консультация отменена" : "Консультация оспорена",
    );

    if (isSuccess) {
      setReasonTarget(null);
    }
  };

  const activeSectionLabel =
    MENU_ITEMS.find(({ id }) => id === activeSection)?.label ??
    "Консультации и предложения";
  const pageTitle = isCompactTabs
    ? activeSectionLabel
    : "Консультации и предложения";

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
                  {pageTitle}
                </TitleElem>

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
                      <option value="disputed">Оспорена</option>
                    </select>
                  )}
                </label>
              </div>

              {activeSection === "offers" && isMentor && (
                <SubTabsMenu
                  ariaLabel="Направление предложений"
                  items={directionItems}
                  activeId={activeTab}
                  onSelect={setActiveTab}
                />
              )}

              {activeSection === "consultations" &&
                consultationDirectionItems.length > 1 && (
                  <SubTabsMenu
                    ariaLabel="Направление консультаций"
                    items={consultationDirectionItems}
                    activeId={effectiveConsultationTab}
                    onSelect={setActiveConsultationTab}
                  />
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
                    Предложений пока нет.
                  </DescriptionElem>
                ) : (
                  <div className="consultation-offers__list">
                    {visibleOffers.map((offer) => {
                      const counterpartId =
                        activeTab === "sent"
                          ? offer.mentee_id
                          : offer.mentor_id;

                      return (
                        <OfferCard
                          key={offer.id}
                          offer={offer}
                          counterpart={profiles[counterpartId]}
                          counterpartId={counterpartId}
                          currentUserId={user?.id}
                          isBusy={offerActionId === offer.id}
                          onAccept={handleAcceptOffer}
                          onReject={handleRejectOffer}
                        />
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

                    return (
                      <ConsultationCard
                        key={consultation.id}
                        consultation={consultation}
                        counterpart={profiles[counterpartId]}
                        counterpartId={counterpartId}
                        currentUserId={user?.id}
                        actionId={actionId}
                        isReviewed={reviewedConsultationIds.has(
                          consultation.id,
                        )}
                        onConduct={(item) => void handleConduct(item)}
                        onConfirm={(item) => void handleConfirm(item)}
                        onDispute={handleDispute}
                        onCancel={handleCancel}
                        onReview={handleReview}
                        onSessionsChange={handleSessionsChange}
                      />
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {reasonTarget && (
        <ConsultationReasonModal
          mode={reasonTarget.mode}
          isSubmitting={actionId === reasonTarget.consultation.id}
          onClose={() => setReasonTarget(null)}
          onConfirm={(reason) => void handleReasonConfirm(reason)}
        />
      )}

      {reviewTarget && (
        <ReviewModal
          isSubmitting={isReviewing}
          onClose={() => setReviewTarget(null)}
          onSubmit={(rating, text) => void handleReviewSubmit(rating, text)}
        />
      )}
    </div>
  );
};
