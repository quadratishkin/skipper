import { MOCK_CURRENT_USER_ID } from "./config";
import {
  createArchivedConsultationService,
  createCareerConsultationService,
  createResumeReviewService,
} from "./profileServices";
import { PROFILE_REVIEWS } from "./reviews";
import type { PublicProfile } from "../api/profile";

export type ProfileMentorRequestStatus =
  "new" | "pending" | "approved" | "rejected";

type ProfileMentorRequest = {
  id: number;
  industry: string;
  status: ProfileMentorRequestStatus;
  applicantComment?: string;
  adminComment?: string;
};

// Мок ответа GET /user/profile/{id}. Структура совпадает с публичным API.
export const PROFILE_PUBLIC_MOCK: PublicProfile = {
  id: MOCK_CURRENT_USER_ID,
  name: "Иван",
  last_name: "Иванов",
  avatar_url: null,
  is_online: true,
  last_seen_at: "2026-10-15T12:30:00Z",
  mentor_profile: {
    headline: "Senior Product Analyst",
    about:
      "Продуктовый аналитик с опытом работы в продуктовых командах и запуске аналитики с нуля. Помогаю переводить бизнес-задачи в понятные метрики и принимать решения на основе данных.",
    skills: [
      { id: 1, name: "SQL", industry: null, synonyms: [] },
      { id: 2, name: "Python", industry: null, synonyms: [] },
      { id: 3, name: "ClickHouse", industry: null, synonyms: [] },
      { id: 4, name: "A/B-тесты", industry: null, synonyms: [] },
      { id: 5, name: "Tableau", industry: null, synonyms: [] },
      { id: 6, name: "Airflow", industry: null, synonyms: [] },
    ],
    help_topics: [
      "Переход в аналитику",
      "Подготовка к собеседованию",
      "Построение дашбордов",
    ],
    contacts: [
      { vk: "https://vk.com/ivan" },
      { telegram: "https://t.me/ivan" },
      { max: "https://max.ru/ivan" },
      { github: "https://github.com/ivan" },
      { gitlab: "https://gitlab.com/ivan" },
      { habr_career: "https://career.habr.com/ivan" },
      { linkedin: "https://www.linkedin.com/in/ivan" },
      { youtube: "https://www.youtube.com/@ivan" },
    ],
    industries: [
      { id: 1, name: "Продуктовая аналитика" },
      { id: 2, name: "BI и визуализация данных" },
      { id: 3, name: "E-commerce" },
    ],
    work_experience: [
      {
        company_name: "Ozon",
        position: "Senior Product Analyst",
        start_date: "2021-03",
        end_date: null,
        description:
          "Отвечаю за аналитику продуктовых команд: воронки, retention и эксперименты. Развиваю self-service-аналитику и помогаю продуктовым менеджерам формулировать гипотезы.",
      },
      {
        company_name: "Skyeng",
        position: "Product Analyst",
        start_date: "2018-06",
        end_date: "2021-02",
        description:
          "Запуск регулярной отчётности по ключевым продуктам, проведение A/B-тестов и исследование пользовательских сценариев вместе с UX-командой.",
      },
    ],
    accepting_new_clients: true,
    stats: {
      completed_sessions_count: 42,
      reviews_count: 6,
      rating_average: 4.9,
    },
    reviews: PROFILE_REVIEWS.map((review) => ({
      ...review,
      mentor_id: MOCK_CURRENT_USER_ID,
    })),
    services: [
      createCareerConsultationService(17, "Аналитика данных"),
      createResumeReviewService(18),
      createArchivedConsultationService(19),
    ],
  },
};

export const PROFILE_MENTOR_REQUESTS: ProfileMentorRequest[] = [
  {
    id: 1,
    industry: "Аналитик данных",
    status: "new",
  },
  {
    id: 2,
    industry: "Бэкенд-разработчик",
    status: "approved",
    applicantComment:
      "Много лет работаю в backend-разработке, готов разбирать реальные задачи и готовить к собеседованиям.",
  },
  {
    id: 3,
    industry: "UI/UX-дизайнер",
    status: "rejected",
    adminComment:
      "Не хватает подтверждённого опыта: в заявке нет конкретных результатов работы и примеров задач. Добавьте, пожалуйста, больше деталей о проектах, вашей роли и измеримых результатах, после чего отправьте заявку повторно.",
  },
  {
    id: 4,
    industry: "Специалист по машинному обучению и Data Science",
    status: "pending",
  },
];
