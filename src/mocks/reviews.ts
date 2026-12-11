import { MOCK_CURRENT_USER_ID } from "./config";
import type { ProfileReview } from "../types/review";

type ReviewSeed = {
  id: number;
  author: string;
  date: string;
  rating: number;
  text: string;
};

const REVIEWS_POOL: ReviewSeed[] = [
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
  {
    id: 7,
    author: "Павел Воробьёв",
    date: "12.02.2024",
    rating: 4.8,
    text: "Разобрали реальные рабочие задачи и договорились, как выстроить процесс дальше. Полезные практические советы.",
  },
  {
    id: 8,
    author: "Ирина Белова",
    date: "28.01.2024",
    rating: 5,
    text: "Помогла увидеть пробелы в знаниях и подобрать материалы для подготовки. Очень внимательный подход к деталям.",
  },
  {
    id: 9,
    author: "Артём Лебедев",
    date: "09.01.2024",
    rating: 4.7,
    text: "Обсудили архитектуру сервиса и возможные точки роста. Стало проще приоритизировать задачи в команде.",
  },
  {
    id: 10,
    author: "Татьяна Егорова",
    date: "20.12.2023",
    rating: 5,
    text: "Хорошая консультация по продукту: помогла сформулировать гипотезы и выбрать метрики для проверки.",
  },
];

const toCreatedAt = (value: string): string => {
  const [day, month, year] = value.split(".");

  return new Date(Number(year), Number(month) - 1, Number(day)).toISOString();
};

const toProfileReview = (
  review: ReviewSeed,
  mentorId: number,
): ProfileReview => {
  const [name, ...lastName] = review.author.split(" ");

  return {
    id: review.id,
    mentor_id: mentorId,
    author: {
      id: review.id,
      name,
      last_name: lastName.join(" "),
      avatar_url: null,
    },
    rating: review.rating,
    text: review.text,
    created_at: toCreatedAt(review.date),
  };
};

export const PROFILE_REVIEWS: ProfileReview[] = REVIEWS_POOL.slice(0, 6).map(
  (review) => toProfileReview(review, 1),
);

const generatedReviews = new Map<number, ProfileReview>();
const reviewOverrides = new Map<
  number,
  Pick<ProfileReview, "rating" | "text">
>();

const applyReviewOverride = (review: ProfileReview): ProfileReview => {
  const override = reviewOverrides.get(review.id);

  return override ? { ...review, ...override } : review;
};

const MENTOR_REVIEWS_MIN = 4;
const MENTOR_REVIEWS_MAX = 6;

const reviewedConsultationIds = new Set<number>();
let nextMockReviewId = 1000;

export type MockReviewInput = {
  consultation_id: number;
  rating: number;
  text: string | null;
};

export const createMockReview = (
  input: MockReviewInput,
): ProfileReview | null => {
  if (reviewedConsultationIds.has(input.consultation_id)) {
    return null;
  }

  reviewedConsultationIds.add(input.consultation_id);

  return {
    id: nextMockReviewId++,
    mentor_id: MOCK_CURRENT_USER_ID,
    author: {
      id: MOCK_CURRENT_USER_ID,
      name: "Иван",
      last_name: "Иванов",
      avatar_url: null,
    },
    rating: input.rating,
    text: input.text,
    created_at: new Date().toISOString(),
  };
};

export const getMentorReviews = (mentorId: string): ProfileReview[] => {
  const numericId = Number(mentorId);
  const seed = Number.isFinite(numericId) ? Math.abs(numericId) : 1;
  const count =
    MENTOR_REVIEWS_MIN + (seed % (MENTOR_REVIEWS_MAX - MENTOR_REVIEWS_MIN + 1));
  const start = seed % REVIEWS_POOL.length;

  return Array.from({ length: count }, (_, index) => {
    const review = REVIEWS_POOL[(start + index) % REVIEWS_POOL.length];
    const profileReview = {
      ...toProfileReview(review, seed),
      id: seed * 100 + index + 1,
    };

    generatedReviews.set(profileReview.id, profileReview);

    return applyReviewOverride(profileReview);
  });
};

export const getMockReviewById = (id: number): ProfileReview | null => {
  const review =
    generatedReviews.get(id) ??
    PROFILE_REVIEWS.find((item) => item.id === id) ??
    null;

  return review ? applyReviewOverride(review) : null;
};

export type MockReviewUpdateInput = {
  rating?: number;
  text?: string | null;
};

export const updateMockReview = (
  id: number,
  input: MockReviewUpdateInput,
): ProfileReview | null => {
  const existing =
    generatedReviews.get(id) ??
    PROFILE_REVIEWS.find((review) => review.id === id) ??
    null;

  if (!existing) return null;

  const updated: ProfileReview = {
    ...existing,
    ...(input.rating !== undefined ? { rating: input.rating } : {}),
    ...(input.text !== undefined ? { text: input.text } : {}),
  };

  reviewOverrides.set(id, {
    rating: updated.rating,
    text: updated.text,
  });
  generatedReviews.set(id, updated);

  return updated;
};
