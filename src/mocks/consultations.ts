import { getMockConsultationOffers } from "./consultationOffers";
import type { Consultation } from "../api/consultations";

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
    },
    {
      id: 2,
      offer: {
        ...receivedOffer,
        id: 6,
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
      sessions_count: 1,
      completed_sessions_count: 0,
      created_at: "2026-11-08T11:30:00.000Z",
      awaiting_since: null,
      completed_at: null,
      cancellation_reason: "Не удалось согласовать время встреч.",
    },
    {
      id: 4,
      offer: {
        ...receivedOffer,
        id: 8,
        chat_id: 8,
        title: "Консультация по продуктовой аналитике",
      },
      status: "rejected",
      isAwaitingConfirmation: false,
      sessions_count: 1,
      completed_sessions_count: 0,
      created_at: "2026-11-05T14:00:00.000Z",
      awaiting_since: null,
      completed_at: "2026-11-07T16:20:00.000Z",
      cancellation_reason: null,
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
    },
  ];
};

let consultations = createMockConsultations();

const cloneConsultation = (consultation: Consultation): Consultation => ({
  ...consultation,
  offer: { ...consultation.offer },
});

export const getMockConsultations = (): Consultation[] =>
  consultations.map(cloneConsultation);

export const conductMockConsultation = (id: number): Consultation | null => {
  const current = consultations.find((consultation) => consultation.id === id);

  if (
    !current ||
    current.status !== "active" ||
    current.isAwaitingConfirmation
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

export const cancelMockConsultation = (
  id: number,
  reason: string,
): Consultation | null => {
  const current = consultations.find((consultation) => consultation.id === id);

  if (!current || current.status !== "active" || !reason.trim()) return null;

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
