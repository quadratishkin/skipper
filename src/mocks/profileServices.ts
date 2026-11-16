import type { PublicProfileService } from "../api/profile";

export const createCareerConsultationService = (
  id: number,
  direction: string,
): PublicProfileService => ({
  id,
  title: "Карьерная консультация",
  description: `Разберём карьерные цели, текущие навыки и составим план развития в направлении «${direction}».`,
  sessions_count: 1,
  session_duration_minutes: 60,
  price_amount: 150000,
  currency: "RUB",
  is_active: true,
});

export const createResumeReviewService = (
  id: number,
): PublicProfileService => ({
  id,
  title: "Разбор резюме и портфолио",
  description:
    "Посмотрю резюме и проекты, подскажу, что усилить перед откликом на вакансии.",
  sessions_count: 1,
  session_duration_minutes: 45,
  price_amount: 100000,
  currency: "RUB",
  is_active: true,
});

export const createArchivedConsultationService = (
  id: number,
): PublicProfileService => ({
  id,
  title: "Архивная консультация",
  description: "Эта услуга недоступна и не должна отображаться.",
  sessions_count: 1,
  session_duration_minutes: 30,
  price_amount: 50000,
  currency: "RUB",
  is_active: false,
});

export const PROFILE_SERVICES_MOCK: PublicProfileService[] = [
  createCareerConsultationService(101, "Фронтенд-разработчик"),
  createResumeReviewService(102),
  {
    id: 103,
    title: "Пакет консультаций по Go",
    description:
      "Пять встреч по 60 минут: разберём горутины, каналы, контекст, конкурентность и типовые задачи с собеседований. Составим план подготовки и будем двигаться по нему от встречи к встрече.",
    sessions_count: 5,
    session_duration_minutes: 60,
    price_amount: 750000,
    currency: "RUB",
    is_active: true,
  },
];
