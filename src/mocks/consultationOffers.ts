import { MOCK_CURRENT_USER_ID } from "./config";
import type {
  ConsultationOffer,
  CreateConsultationOfferRequest,
} from "../api/consultationOffers";

let mockOffers: ConsultationOffer[] = [
  {
    id: 1,
    chat_id: 1,
    title: "Карьерная консультация",
    description:
      "Разберём карьерные цели, текущие навыки и составим план развития в направлении «Фронтенд-разработчик».",
    starts_at: "2026-11-20T15:00:00.000Z",
    duration_minutes: 60,
    price: 500000,
    consultation_type: "single",
    sessions_count: 1,
    mentor_id: MOCK_CURRENT_USER_ID,
    mentee_id: 2,
    status: "pending",
    created_at: "2026-11-16T10:15:00.000Z",
    decided_at: null,
  },
  {
    id: 2,
    chat_id: 2,
    title: "Пакет консультаций по Go",
    description:
      "Пять встреч по 60 минут: горутины, каналы, контекст и типовые задачи с собеседований.",
    starts_at: "2026-11-22T12:00:00.000Z",
    duration_minutes: 60,
    price: 750000,
    consultation_type: "series",
    sessions_count: 5,
    mentor_id: MOCK_CURRENT_USER_ID,
    mentee_id: 3,
    status: "accepted",
    created_at: "2026-11-14T09:40:00.000Z",
    decided_at: "2026-11-15T08:20:00.000Z",
  },
  {
    id: 3,
    chat_id: 5,
    title: "Разбор резюме и портфолио",
    description:
      "Посмотрю резюме и проекты, подскажу, что усилить перед откликом на вакансии.",
    starts_at: "2026-11-18T17:30:00.000Z",
    duration_minutes: 45,
    price: 300000,
    consultation_type: "single",
    sessions_count: 1,
    mentor_id: MOCK_CURRENT_USER_ID,
    mentee_id: 4,
    status: "rejected",
    created_at: "2026-11-12T14:05:00.000Z",
    decided_at: "2026-11-13T16:45:00.000Z",
  },
  {
    id: 4,
    chat_id: 6,
    title: "Разбор архитектуры проекта",
    description:
      "Посмотрим текущую архитектуру, обсудим границы сервисов и наметим шаги развития без лишнего усложнения.",
    starts_at: "2026-11-25T16:00:00.000Z",
    duration_minutes: 90,
    price: 600000,
    consultation_type: "single",
    sessions_count: 1,
    mentor_id: 2,
    mentee_id: MOCK_CURRENT_USER_ID,
    status: "pending",
    created_at: "2026-11-15T11:20:00.000Z",
    decided_at: null,
  },
  {
    id: 5,
    chat_id: 7,
    title: "Подготовка к собеседованию",
    description:
      "Разберём типовые вопросы, структуру ответов и потренируем рассказ о проектах и опыте.",
    starts_at: "2026-12-01T10:00:00.000Z",
    duration_minutes: 60,
    price: 400000,
    consultation_type: "single",
    sessions_count: 1,
    mentor_id: 3,
    mentee_id: MOCK_CURRENT_USER_ID,
    status: "accepted",
    created_at: "2026-11-13T18:30:00.000Z",
    decided_at: "2026-11-14T09:10:00.000Z",
  },
];

const cloneOffer = (offer: ConsultationOffer): ConsultationOffer => ({
  ...offer,
});

export const getMockConsultationOffers = (): ConsultationOffer[] =>
  mockOffers.map(cloneOffer);

export const createMockConsultationOffer = (
  payload: CreateConsultationOfferRequest,
): ConsultationOffer => {
  const nextId =
    mockOffers.reduce((max, offer) => Math.max(max, offer.id), 0) + 1;
  const offer: ConsultationOffer = {
    id: nextId,
    chat_id: payload.chat_id,
    title: payload.title,
    description: payload.description,
    starts_at: payload.starts_at ?? null,
    duration_minutes: payload.duration_minutes ?? null,
    price: payload.price ?? null,
    consultation_type: payload.consultation_type ?? "single",
    sessions_count: payload.sessions_count ?? 1,
    mentor_id: MOCK_CURRENT_USER_ID,
    mentee_id: 2,
    status: "pending",
    created_at: new Date().toISOString(),
    decided_at: null,
  };

  mockOffers = [offer, ...mockOffers];

  return cloneOffer(offer);
};

export const acceptMockConsultationOffer = (
  id: number,
): ConsultationOffer | null => {
  const offer = mockOffers.find((item) => item.id === id);

  if (!offer || offer.status !== "pending") return null;

  offer.status = "accepted";
  offer.decided_at = new Date().toISOString();

  return cloneOffer(offer);
};

export const rejectMockConsultationOffer = (
  id: number,
): ConsultationOffer | null => {
  const offer = mockOffers.find((item) => item.id === id);

  if (!offer || offer.status !== "pending") return null;

  offer.status = "rejected";
  offer.decided_at = new Date().toISOString();

  return cloneOffer(offer);
};
