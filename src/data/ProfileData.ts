import type { PublicProfile } from "../api/profile";

export type ProfileMentorRequestStatus = "pending" | "approved" | "rejected";

export interface IProfileMentorRequest {
  id: number;
  industry: string;
  status: ProfileMentorRequestStatus;
}

export interface IProfileReview {
  id: number;
  author: string;
  date: string;
  rating: number;
  text: string;
}

// Мок ответа GET /user/profile/{id}. Структура совпадает с публичным API.
export const PROFILE_PUBLIC_MOCK: PublicProfile = {
  id: 42,
  name: "Иванов",
  last_name: "Иван",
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
      {
        id: 17,
        title: "Карьерная консультация",
        description:
          "Разберём карьерный трек, текущие навыки и составим план развития в аналитике данных.",
        sessions_count: 1,
        session_duration_minutes: 60,
        price_amount: 150000,
        currency: "RUB",
        is_active: true,
      },
      {
        id: 18,
        title: "Разбор резюме и портфолио",
        description:
          "Посмотрю резюме и проекты, подскажу, что усилить перед откликом на вакансии.",
        sessions_count: 1,
        session_duration_minutes: 45,
        price_amount: 100000,
        currency: "RUB",
        is_active: true,
      },
      {
        id: 19,
        title: "Архивная консультация",
        description: "Эта услуга недоступна и не должна отображаться.",
        sessions_count: 1,
        session_duration_minutes: 30,
        price_amount: 50000,
        currency: "RUB",
        is_active: false,
      },
    ],
  },
};

export const PROFILE_MENTOR_REQUESTS: IProfileMentorRequest[] = [
  {
    id: 1,
    industry: "Продуктовая аналитика",
    status: "pending",
  },
  {
    id: 2,
    industry: "Backend-разработка",
    status: "approved",
  },
  {
    id: 3,
    industry: "UX/UI-дизайн",
    status: "rejected",
  },
  {
    id: 4,
    industry: "Data Science",
    status: "pending",
  },
];

export const PROFILE_REVIEWS: IProfileReview[] = [
  {
    id: 1,
    author: "Сергей Иванов",
    date: "01.07.2024",
    rating: 4.9,
    text: "Помог разобраться с выбором направления и составил понятный план перехода в аналитику. Всё структурно и по делу.",
  },
  {
    id: 2,
    author: "Анна Смирнова",
    date: "14.06.2024",
    rating: 5,
    text: "Разобрали резюме и подготовку к собеседованию. После консультации стало ясно, какие пробелы закрывать в первую очередь.",
  },
  {
    id: 3,
    author: "Михаил Петров",
    date: "02.05.2024",
    rating: 5,
    text: "Полезная консультация по архитектуре проекта. Много практических примеров, которые сразу применил в работе.",
  },
  {
    id: 4,
    author: "Екатерина Орлова",
    date: "18.04.2024",
    rating: 5,
    text: "Помог подготовиться к выступлению на конференции: собрали структуру, отрепетировали вопросы и ответы.",
  },
  {
    id: 5,
    author: "Дмитрий Соколов",
    date: "21.03.2024",
    rating: 5,
    text: "Понятно объяснил, как выстроить карьерный трек в backend-разработке и на какие технологии делать ставку.",
  },
  {
    id: 6,
    author: "Ольга Кузнецова",
    date: "05.03.2024",
    rating: 5,
    text: "Консультация по продукту была полезной: разобрали конкретный кейс и наметили следующие шаги.",
  },
];
