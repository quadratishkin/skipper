import {
  createArchivedConsultationService,
  createCareerConsultationService,
  createResumeReviewService,
} from "./ProfileServicesData";
import type { PublicProfile } from "../api/profile";

export type ProfileMentorRequestStatus = "pending" | "approved" | "rejected";

interface ProfileMentorRequest {
  id: number;
  industry: string;
  status: ProfileMentorRequestStatus;
}

// Мок ответа GET /user/profile/{id}. Структура совпадает с публичным API.
export const PROFILE_PUBLIC_MOCK: PublicProfile = {
  id: 42,
  name: "Иван",
  last_name: "Иванов",
  avatar_url: null,
  is_online: true,
  last_seen_at: "2026-10-15T12:30:00Z",
  mentor_profile: {
    headline: "Senior Product Analyst",
    about:
      "Продуктовый аналитик с опытом работы в продуктовых командах и запуске аналитики с нуля. Помогаю переводить бизнес-задачи в понятные метрики и принимать решения на основе данных.",
    help_description:
      "Помогаю с **SQL**, построением дашбордов и подготовкой к собеседованиям. Разбираю реальные кейсы и даю практические следующие шаги.",
    skills: [
      { id: 1, name: "SQL" },
      { id: 2, name: "Python" },
      { id: 3, name: "ClickHouse" },
      { id: 4, name: "A/B-тесты" },
      { id: 5, name: "Tableau" },
      { id: 6, name: "Airflow" },
    ],
    help_topics: [
      { id: 1, name: "Переход в аналитику" },
      { id: 2, name: "Подготовка к собеседованию" },
      { id: 3, name: "Построение дашбордов" },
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
    status: "pending",
  },
  {
    id: 2,
    industry: "Бэкенд-разработчик",
    status: "approved",
  },
  {
    id: 3,
    industry: "UI/UX-дизайнер",
    status: "rejected",
  },
  {
    id: 4,
    industry: "Специалист по машинному обучению и Data Science",
    status: "pending",
  },
];
