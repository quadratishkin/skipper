import type { ProfileReview } from "../types/review";

const REVIEWS_POOL: ProfileReview[] = [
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

export const PROFILE_REVIEWS: ProfileReview[] = REVIEWS_POOL.slice(0, 6);

const MENTOR_REVIEWS_MIN = 4;
const MENTOR_REVIEWS_MAX = 6;

export const getMentorReviews = (mentorId: string): ProfileReview[] => {
  const numericId = Number(mentorId);
  const seed = Number.isFinite(numericId) ? Math.abs(numericId) : 1;
  const count =
    MENTOR_REVIEWS_MIN + (seed % (MENTOR_REVIEWS_MAX - MENTOR_REVIEWS_MIN + 1));
  const start = seed % REVIEWS_POOL.length;

  return Array.from({ length: count }, (_, index) => {
    const review = REVIEWS_POOL[(start + index) % REVIEWS_POOL.length];

    return {
      ...review,
      id: seed * 100 + index + 1,
    };
  });
};
