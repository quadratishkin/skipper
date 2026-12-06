import { useEffect, useState } from "react";
import {
  RiInboxArchiveLine,
  RiSendPlaneLine,
  RiUserReceived2Line,
  RiUserStarLine,
} from "react-icons/ri";
import { useSearchParams } from "react-router";
import { toast } from "sonner";

import type {
  ConsultationStatusFilter,
  ConsultationTab,
  OfferStatusFilter,
  OfferTab,
  PageSection,
} from "./consts";
import { trackGoal } from "../../analytics/metrika";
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
} from "../../api/consultations";
import { getUserProfile, type PublicProfile } from "../../api/profile";
import {
  createReview,
  getCreateReviewErrorMessage,
  type CreateReviewRequest,
} from "../../api/reviews";
import type { SubTabsMenuItem } from "../../components/navigation/SubTabsMenu/types";
import { useAuth } from "../../hooks/useAuth";
import { UserRole } from "../../types/user";
import { logBackgroundError } from "../../utils/logBackgroundError";

type ReasonTarget = {
  consultation: Consultation;
  mode: "cancel" | "dispute";
};

const REVIEWED_CONSULTATIONS_STORAGE_PREFIX = "reviewed-consultations";

const getReviewedConsultationsStorageKey = (userId?: number) =>
  `${REVIEWED_CONSULTATIONS_STORAGE_PREFIX}:${userId ?? "guest"}`;

const readReviewedConsultationIds = (storageKey: string): Set<number> => {
  try {
    const rawValue = localStorage.getItem(storageKey);
    const parsedValue: unknown = rawValue ? JSON.parse(rawValue) : [];

    if (!Array.isArray(parsedValue)) return new Set();

    return new Set(
      parsedValue.filter(
        (value): value is number => Number.isInteger(value) && value > 0,
      ),
    );
  } catch {
    return new Set();
  }
};

export const useConsultationOffersPage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const targetConsultationId = Number(searchParams.get("consultation") ?? 0);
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
  const [reasonTarget, setReasonTarget] = useState<ReasonTarget | null>(null);
  const [reviewTarget, setReviewTarget] = useState<Consultation | null>(null);
  const [reviewedConsultationIds, setReviewedConsultationIds] = useState<
    Set<number>
  >(() =>
    readReviewedConsultationIds(getReviewedConsultationsStorageKey(user?.id)),
  );
  const [isReviewing, setIsReviewing] = useState(false);
  const [isReviewThanksOpen, setIsReviewThanksOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(
        getReviewedConsultationsStorageKey(user?.id),
        JSON.stringify([...reviewedConsultationIds]),
      );
    } catch {
      // Локальное сохранение — вспомогательное; при ошибке продолжаем работу.
    }
  }, [reviewedConsultationIds, user?.id]);

  useEffect(() => {
    let isCancelled = false;
    let scrollTimeoutId: number | null = null;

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
              // Профиль может быть недоступен; карточка покажет fallback по ID.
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

            scrollTimeoutId = window.setTimeout(() => {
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
      if (scrollTimeoutId !== null) window.clearTimeout(scrollTimeoutId);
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
        void onSuccess().catch((error: unknown) => {
          logBackgroundError("Не удалось обновить список консультаций", error);
        });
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
        trackGoal("offer_accepted", {
          offer_id: offer.id,
          role: "mentee",
          format: offer.consultation_type,
        });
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
    onSuccess?: (updated: Consultation) => void,
  ): Promise<boolean> => {
    setActionId(id);

    try {
      const updated = await action();
      updateConsultation(updated);
      toast.success(successMessage);
      onSuccess?.(updated);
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
      () => {
        trackGoal("consultation_conducted", {
          consultation_id: consultation.id,
          role: "mentor",
          format: consultation.offer.consultation_type,
        });
      },
    );

  const handleConfirm = (consultation: Consultation) =>
    runConsultationAction(
      consultation.id,
      () => confirmConsultation(consultation.id),
      "Завершение консультации подтверждено",
      () => {
        trackGoal("consultation_confirmed", {
          consultation_id: consultation.id,
          role: "mentee",
          format: consultation.offer.consultation_type,
        });
      },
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
      (updated) => {
        if (
          updated.isAwaitingConfirmation &&
          !consultation.isAwaitingConfirmation
        ) {
          trackGoal("consultation_conducted", {
            consultation_id: consultation.id,
            role: "mentor",
            format: consultation.offer.consultation_type,
          });
        }
      },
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
      trackGoal("review_submitted", {
        consultation_id: reviewTarget.id,
        rating,
      });
      setReviewedConsultationIds((prev) => {
        const next = new Set(prev);
        next.add(reviewTarget.id);
        return next;
      });
      setReviewTarget(null);
      setIsReviewThanksOpen(true);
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
        setIsReviewThanksOpen(true);
        return;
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

  return {
    activeSection,
    activeTab,
    actionId,
    consultationDirectionItems,
    consultationStatusFilter,
    currentUserId: user?.id,
    directionItems,
    effectiveConsultationTab,
    error,
    handleAcceptOffer,
    handleCancel,
    handleConduct,
    handleConfirm,
    handleDispute,
    handleReasonConfirm,
    handleRejectOffer,
    handleReview,
    handleReviewSubmit,
    handleSessionsChange,
    closeReviewThanks: () => setIsReviewThanksOpen(false),
    isMentor,
    isLoading,
    isReviewThanksOpen,
    isReviewing,
    offerActionId,
    offerStatusFilter,
    profiles,
    reasonTarget,
    reviewTarget,
    reviewedConsultationIds,
    setActiveConsultationTab,
    setActiveSection,
    setActiveTab,
    setConsultationStatusFilter,
    setOfferStatusFilter,
    setReasonTarget,
    setReviewTarget,
    visibleConsultations,
    visibleOffers,
  };
};
