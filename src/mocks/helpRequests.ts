import { MOCK_CURRENT_USER_ID, role } from "./config";
import type {
  CreateHelpRequestPayload,
  HelpRequest,
  HelpRequestIndustry,
  UpdateHelpRequestPayload,
} from "../api/helpRequests";
import { INDUSTRIES_WITH_SKILLS_DATA } from "../data/industriesWithSkills";
import { UserRole } from "../types/user";

const currentAuthor = {
  id: MOCK_CURRENT_USER_ID,
  name: "Иван",
  last_name: "Иванов",
  avatar_url: null,
};

const otherAuthor = {
  id: 7,
  name: "Анна",
  last_name: "Смирнова",
  avatar_url: null,
};

const getIndustry = (industryId: number): HelpRequestIndustry | null => {
  const industry = INDUSTRIES_WITH_SKILLS_DATA.find(
    (item) => item.id === industryId,
  );

  return industry ? { id: industry.id, name: industry.industry } : null;
};

let nextId = 4;

let helpRequests: HelpRequest[] = [
  {
    id: 1,
    author: currentAuthor,
    title: "Помочь с деплоем проекта",
    description:
      "Нужно настроить CI/CD и развернуть приложение на сервере. Есть Docker и базовые знания Linux.",
    budget: 5000,
    industry: getIndustry(1),
    deadline: "2027-01-31",
    status: "open",
    created_at: "2026-12-09T10:00:00.000Z",
  },
  {
    id: 2,
    author: otherAuthor,
    title: "Разобраться с алгоритмами",
    description:
      "Готовлюсь к собеседованию, нужна помощь с динамическим программированием и графами.",
    budget: null,
    industry: getIndustry(2),
    deadline: null,
    status: "open",
    created_at: "2026-12-08T14:30:00.000Z",
  },
  {
    id: 3,
    author: currentAuthor,
    title: "Консультация по продуктовой аналитике",
    description: "Нужно разобрать метрики воронки и выбрать инструменты.",
    budget: 3000,
    industry: getIndustry(3),
    deadline: null,
    status: "closed",
    created_at: "2026-12-01T09:15:00.000Z",
  },
];

export const getMockHelpRequests = (): HelpRequest[] => {
  const sorted = [...helpRequests].sort(
    (first, second) =>
      new Date(second.created_at).getTime() -
      new Date(first.created_at).getTime(),
  );

  if (role === UserRole.MENTOR) {
    return sorted.filter(
      (request) =>
        request.author.id === MOCK_CURRENT_USER_ID || request.status === "open",
    );
  }

  return sorted.filter((request) => request.author.id === MOCK_CURRENT_USER_ID);
};

export const getMockHelpRequest = (id: number): HelpRequest | null =>
  getMockHelpRequests().find((request) => request.id === id) ?? null;

export const createMockHelpRequest = (
  payload: CreateHelpRequestPayload,
): HelpRequest => {
  const request: HelpRequest = {
    id: nextId++,
    author: currentAuthor,
    title: payload.title,
    description: payload.description,
    budget: payload.budget,
    industry:
      payload.industry_id === null ? null : getIndustry(payload.industry_id),
    deadline: payload.deadline,
    status: "open",
    created_at: new Date().toISOString(),
  };

  helpRequests = [request, ...helpRequests];

  return request;
};

export const updateMockHelpRequest = (
  id: number,
  payload: UpdateHelpRequestPayload,
): HelpRequest | null => {
  const current = helpRequests.find(
    (request) =>
      request.id === id && request.author.id === MOCK_CURRENT_USER_ID,
  );

  if (!current) return null;

  const updated: HelpRequest = {
    ...current,
    ...(payload.title !== undefined ? { title: payload.title } : {}),
    ...(payload.description !== undefined
      ? { description: payload.description }
      : {}),
    ...(payload.budget !== undefined ? { budget: payload.budget } : {}),
    ...(payload.industry_id !== undefined
      ? {
          industry:
            payload.industry_id === null
              ? null
              : getIndustry(payload.industry_id),
        }
      : {}),
    ...(payload.deadline !== undefined ? { deadline: payload.deadline } : {}),
    ...(payload.status !== undefined ? { status: payload.status } : {}),
  };

  helpRequests = helpRequests.map((request) =>
    request.id === id ? updated : request,
  );

  return updated;
};

export const deleteMockHelpRequest = (id: number): boolean => {
  const exists = helpRequests.some(
    (request) =>
      request.id === id && request.author.id === MOCK_CURRENT_USER_ID,
  );

  if (!exists) return false;

  helpRequests = helpRequests.filter((request) => request.id !== id);

  return true;
};
