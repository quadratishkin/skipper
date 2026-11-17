export type MenteeRequest = {
  id: string;
  title: string;
  industry: string;
  skills: string[];
  description: string;
  deadline?: string;
  budgetFrom?: number;
  budgetTo?: number;
  budgetUnknown?: boolean;
  createdAt: string;
  authorId: number;
  authorName: string;
};

const STORAGE_KEY_PREFIX = "skipper:mentee-requests";

const getStorageKey = (userId: number) => `${STORAGE_KEY_PREFIX}:${userId}`;

const isMenteeRequest = (value: unknown): value is MenteeRequest => {
  if (typeof value !== "object" || value === null) return false;

  const request = value as Partial<MenteeRequest>;

  return (
    typeof request.id === "string" &&
    typeof request.title === "string" &&
    typeof request.industry === "string" &&
    typeof request.description === "string" &&
    Array.isArray(request.skills) &&
    typeof request.createdAt === "string" &&
    typeof request.authorId === "number" &&
    typeof request.authorName === "string"
  );
};

export const getMenteeRequests = (userId: number): MenteeRequest[] => {
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));

    if (!raw) return [];

    const data: unknown = JSON.parse(raw);

    return Array.isArray(data) ? data.filter(isMenteeRequest) : [];
  } catch {
    return [];
  }
};

// Пока нет API общего списка заявок, для поиска собираем заявки,
// созданные всеми пользователями в этом браузере.
export const getMenteeRequestsForSearch = (): MenteeRequest[] => {
  const requests = new Map<string, MenteeRequest>();

  try {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const storageKey = window.localStorage.key(index);

      if (!storageKey?.startsWith(`${STORAGE_KEY_PREFIX}:`)) continue;

      const raw = window.localStorage.getItem(storageKey);

      if (!raw) continue;

      const data: unknown = JSON.parse(raw);

      if (!Array.isArray(data)) continue;

      data.filter(isMenteeRequest).forEach((request) => {
        requests.set(request.id, request);
      });
    }
  } catch {
    return [];
  }

  return [...requests.values()].sort(
    (first, second) =>
      new Date(second.createdAt).getTime() -
      new Date(first.createdAt).getTime(),
  );
};

export const addMenteeRequest = (
  userId: number,
  request: MenteeRequest,
): MenteeRequest[] => {
  const requests = [request, ...getMenteeRequests(userId)];

  try {
    window.localStorage.setItem(
      getStorageKey(userId),
      JSON.stringify(requests),
    );
  } catch {
    // localStorage может быть недоступен, но заявку всё равно показываем
  }

  return requests;
};

export const getMenteeRequestById = (
  userId: number,
  requestId: string,
): MenteeRequest | null =>
  getMenteeRequests(userId).find((request) => request.id === requestId) ?? null;

export const updateMenteeRequest = (
  userId: number,
  request: MenteeRequest,
): MenteeRequest[] => {
  const requests = getMenteeRequests(userId).map((item) =>
    item.id === request.id ? request : item,
  );

  try {
    window.localStorage.setItem(
      getStorageKey(userId),
      JSON.stringify(requests),
    );
  } catch {
    // localStorage может быть недоступен
  }

  return requests;
};

export const deleteMenteeRequest = (
  userId: number,
  requestId: string,
): MenteeRequest[] => {
  const requests = getMenteeRequests(userId).filter(
    (request) => request.id !== requestId,
  );

  try {
    window.localStorage.setItem(
      getStorageKey(userId),
      JSON.stringify(requests),
    );
  } catch {
    // localStorage может быть недоступен
  }

  return requests;
};

export const createMenteeRequest = (
  data: Omit<MenteeRequest, "id" | "createdAt">,
): MenteeRequest => ({
  ...data,
  id:
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}`,
  createdAt: new Date().toISOString(),
});
