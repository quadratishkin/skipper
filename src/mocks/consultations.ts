import { getMockConsultationOffers } from "./consultationOffers";
import type { Consultation } from "../api/consultations";
import { CONSULTATION_REASON_MAX_LENGTH } from "../constants/values";

const createMockConsultations = (): Consultation[] => {
  const offers = getMockConsultationOffers();
  const sentOffer = offers.find((offer) => offer.id === 2);
  const receivedOffer = offers.find((offer) => offer.id === 5);

  if (!sentOffer || !receivedOffer) return [];

  return [
    {
      id: 1,
      offer: { ...sentOffer },
      status: "active",
      isAwaitingConfirmation: false,
      sessions_count: 5,
      completed_sessions_count: 0,
      created_at: "2026-11-15T08:20:00.000Z",
      awaiting_since: null,
      completed_at: null,
      cancellation_reason: null,
      dispute_reason: null,
    },
    {
      id: 2,
      offer: {
        ...receivedOffer,
        chat_id: 6,
        title: "Подготовка к собеседованию",
      },
      status: "completed",
      isAwaitingConfirmation: false,
      sessions_count: 1,
      completed_sessions_count: 1,
      created_at: "2026-11-10T09:10:00.000Z",
      awaiting_since: null,
      completed_at: "2026-11-12T18:40:00.000Z",
      cancellation_reason: null,
      dispute_reason: null,
    },
    {
      id: 3,
      offer: {
        ...sentOffer,
        id: 7,
        chat_id: 7,
        title: "Разбор архитектуры сервиса",
      },
      status: "cancelled",
      isAwaitingConfirmation: false,
      sessions_count: 5,
      completed_sessions_count: 0,
      created_at: "2026-11-08T11:30:00.000Z",
      awaiting_since: null,
      completed_at: null,
      cancellation_reason: "Не удалось согласовать время встреч.",
      dispute_reason: null,
    },
    {
      id: 4,
      offer: {
        ...receivedOffer,
        id: 8,
        chat_id: 8,
        title: "Консультация по продуктовой аналитике",
      },
      status: "disputed",
      isAwaitingConfirmation: false,
      sessions_count: 1,
      completed_sessions_count: 0,
      created_at: "2026-11-05T14:00:00.000Z",
      awaiting_since: null,
      completed_at: null,
      cancellation_reason: null,
      dispute_reason: "Консультация не была проведена.",
    },
    {
      id: 5,
      offer: {
        ...receivedOffer,
        id: 9,
        chat_id: 9,
        title: "Разбор карьерного плана",
      },
      status: "active",
      isAwaitingConfirmation: true,
      sessions_count: 1,
      completed_sessions_count: 1,
      created_at: "2026-11-01T10:00:00.000Z",
      awaiting_since: "2026-11-02T12:00:00.000Z",
      completed_at: null,
      cancellation_reason: null,
      dispute_reason: null,
    },
  ];
};

let consultations = createMockConsultations();

const cloneConsultation = (consultation: Consultation): Consultation => ({
  ...consultation,
  offer: { ...consultation.offer },
});

const createConsultationFromOffer = (offerId: number): Consultation | null => {
  const offer = getMockConsultationOffers().find((item) => item.id === offerId);

  if (!offer || offer.status !== "accepted") return null;

  return {
    id: 1000 + offer.id,
    offer: { ...offer },
    status: "active",
    isAwaitingConfirmation: false,
    sessions_count: offer.sessions_count,
    completed_sessions_count: 0,
    created_at: offer.decided_at ?? offer.created_at,
    awaiting_since: null,
    completed_at: null,
    cancellation_reason: null,
    dispute_reason: null,
  };
};

export const getMockConsultations = (): Consultation[] => {
  const knownOfferIds = new Set(
    consultations.map((consultation) => consultation.offer.id),
  );
  const acceptedOffers = getMockConsultationOffers().filter(
    (offer) => offer.status === "accepted" && !knownOfferIds.has(offer.id),
  );
  const generated = acceptedOffers.flatMap((offer) => {
    const consultation = createConsultationFromOffer(offer.id);

    return consultation ? [consultation] : [];
  });

  if (generated.length > 0) {
    consultations = [...consultations, ...generated];
  }

  return consultations.map(cloneConsultation);
};

export const conductMockConsultation = (id: number): Consultation | null => {
  const current = consultations.find((consultation) => consultation.id === id);

  if (
    !current ||
    current.status !== "active" ||
    current.isAwaitingConfirmation ||
    current.offer.consultation_type === "series"
  ) {
    return null;
  }

  const updated: Consultation = {
    ...current,
    isAwaitingConfirmation: true,
    awaiting_since: new Date().toISOString(),
  };

  consultations = consultations.map((consultation) =>
    consultation.id === id ? updated : consultation,
  );

  return cloneConsultation(updated);
};

export const confirmMockConsultation = (id: number): Consultation | null => {
  const current = consultations.find((consultation) => consultation.id === id);

  if (!current || !current.isAwaitingConfirmation) return null;

  const updated: Consultation = {
    ...current,
    status: "completed",
    isAwaitingConfirmation: false,
    completed_sessions_count: current.sessions_count,
    completed_at: new Date().toISOString(),
  };

  consultations = consultations.map((consultation) =>
    consultation.id === id ? updated : consultation,
  );

  return cloneConsultation(updated);
};

export const changeMockConsultationProgress = (
  id: number,
  completedSessionsCount: number,
): Consultation | null => {
  const current = consultations.find((consultation) => consultation.id === id);

  if (
    !current ||
    current.status !== "active" ||
    current.offer.consultation_type !== "series" ||
    !Number.isInteger(completedSessionsCount) ||
    completedSessionsCount < 0 ||
    completedSessionsCount > current.sessions_count
  ) {
    return null;
  }

  const isCompleted = completedSessionsCount >= current.sessions_count;
  const updated: Consultation = {
    ...current,
    completed_sessions_count: completedSessionsCount,
    isAwaitingConfirmation: isCompleted,
    awaiting_since: isCompleted ? new Date().toISOString() : null,
  };

  consultations = consultations.map((consultation) =>
    consultation.id === id ? updated : consultation,
  );

  return cloneConsultation(updated);
};

export const disputeMockConsultation = (
  id: number,
  reason: string,
): Consultation | null => {
  const current = consultations.find((consultation) => consultation.id === id);

  if (
    !current ||
    !current.isAwaitingConfirmation ||
    !reason.trim() ||
    reason.trim().length > CONSULTATION_REASON_MAX_LENGTH
  ) {
    return null;
  }

  const updated: Consultation = {
    ...current,
    status: "disputed",
    isAwaitingConfirmation: false,
    awaiting_since: null,
    dispute_reason: reason.trim(),
  };

  consultations = consultations.map((consultation) =>
    consultation.id === id ? updated : consultation,
  );

  return cloneConsultation(updated);
};

export const cancelMockConsultation = (
  id: number,
  reason: string,
): Consultation | null => {
  const current = consultations.find((consultation) => consultation.id === id);

  if (
    !current ||
    current.status !== "active" ||
    current.isAwaitingConfirmation ||
    !reason.trim()
  ) {
    return null;
  }

  const updated: Consultation = {
    ...current,
    status: "cancelled",
    isAwaitingConfirmation: false,
    cancellation_reason: reason.trim(),
  };

  consultations = consultations.map((consultation) =>
    consultation.id === id ? updated : consultation,
  );

  return cloneConsultation(updated);
};
