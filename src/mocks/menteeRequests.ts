import type { MenteeRequest } from "../data/MenteeRequestsData";

export const MOCK_MENTEE_REQUESTS: MenteeRequest[] = [
  {
    id: "mock-request-1",
    title: "Подготовка к собеседованию на продуктового аналитика",
    industry: "Аналитика данных",
    skills: ["SQL", "Python", "A/B-тесты", "Продуктовые метрики"],
    description:
      "Хочу разобрать типовые кейсы, структуру ответов и вопросы по метрикам. Есть 2 года опыта в аналитике.",
    deadline: "2026-12-01",
    budgetFrom: 5000,
    budgetTo: 15000,
    createdAt: "2026-11-17T10:20:00.000Z",
    authorId: 2,
    authorName: "Алина Кузнецова",
  },
  {
    id: "mock-request-2",
    title: "Помочь собрать портфолио фронтенд-разработчика",
    industry: "Frontend разработка",
    skills: ["React", "TypeScript", "Git", "Портфолио"],
    description:
      "Нужен разбор текущих проектов и план, что добавить в портфолио для отклика на junior-позиции.",
    budgetUnknown: true,
    createdAt: "2026-11-16T15:40:00.000Z",
    authorId: 3,
    authorName: "Максим Орлов",
  },
  {
    id: "mock-request-3",
    title: "Разобрать архитектуру сервиса на Go",
    industry: "Backend разработка",
    skills: ["Go", "PostgreSQL", "gRPC", "Docker"],
    description:
      "Есть pet-проект с несколькими сервисами. Хочу понять, как улучшить структуру и обработку ошибок.",
    deadline: "2026-12-10",
    budgetFrom: 8000,
    createdAt: "2026-11-15T09:05:00.000Z",
    authorId: 4,
    authorName: "Дарья Лебедева",
  },
  {
    id: "mock-request-4",
    title: "Консультация по дизайн-системе",
    industry: "UI/UX-дизайн",
    skills: ["Figma", "Дизайн-системы", "Компонентный подход"],
    description:
      "Нужно помочь с базовой структурой дизайн-системы для небольшой продуктовой команды.",
    budgetTo: 10000,
    createdAt: "2026-11-14T18:30:00.000Z",
    authorId: 5,
    authorName: "Игорь Соколов",
  },
];
