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
    typeof request.createdAt === "string"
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
