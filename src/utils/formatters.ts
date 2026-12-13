export const formatCurrency = (amount: number, currency = "RUB"): string => {
  try {
    return new Intl.NumberFormat("ru-RU", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
};

export const pluralizeRu = (
  value: number,
  forms: [string, string, string],
): string => {
  const abs = Math.abs(value) % 100;
  const lastDigit = abs % 10;

  if (abs > 10 && abs < 20) return forms[2];
  if (lastDigit > 1 && lastDigit < 5) return forms[1];
  if (lastDigit === 1) return forms[0];

  return forms[2];
};

export const formatSessionsCount = (count?: number): string | null => {
  if (typeof count !== "number") return null;

  return `${count} ${pluralizeRu(count, ["сессия", "сессии", "сессий"])}`;
};

export const formatReviewsCount = (count?: number): string | null => {
  if (typeof count !== "number") return null;

  return `${count} ${pluralizeRu(count, ["отзыв", "отзыва", "отзывов"])}`;
};

export const formatDate = (value: string | Date): string =>
  new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(typeof value === "string" ? new Date(value) : value);

export const formatPersonName = (
  name?: string | null,
  lastName?: string | null,
): string => [name, lastName].filter(Boolean).join(" ").trim();

export const formatDateOrNull = (value?: string | null): string | null => {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return formatDate(date);
};

export const formatMonthYear = (value?: string | null): string => {
  if (!value) return "";

  const match = /^(\d{4})-(\d{2})/.exec(value);

  if (!match) return value;

  const year = Number(match[1]);
  const month = Number(match[2]);

  if (!Number.isFinite(year) || month < 1 || month > 12) {
    return value;
  }

  return new Intl.DateTimeFormat("ru-RU", {
    month: "long",
    year: "numeric",
  })
    .format(new Date(year, month - 1, 1))
    .replace(/\s*г\.$/, "");
};

export const formatMonthNumeric = (value?: string | null): string => {
  if (!value) return "";

  const match = /^(\d{4})-(\d{2})/.exec(value);

  if (!match) return value;

  return `${match[2]}.${match[1]}`;
};

const formatWorkPeriodValue = (
  start: string | null | undefined,
  end: string | null | undefined,
  formatMonth: (value?: string | null) => string,
  currentLabel: string,
): string => {
  const startLabel = formatMonth(start);
  const endLabel = end ? formatMonth(end) : startLabel ? currentLabel : "";

  if (!startLabel) return endLabel;
  if (!endLabel) return startLabel;

  return `${startLabel} — ${endLabel}`;
};

export const formatWorkPeriod = (
  start?: string | null,
  end?: string | null,
): string =>
  formatWorkPeriodValue(start, end, formatMonthYear, "настоящее время");

export const formatWorkPeriodNumeric = (
  start?: string | null,
  end?: string | null,
): string =>
  formatWorkPeriodValue(start, end, formatMonthNumeric, "по настоящее время");

export const getInitials = (name: string, lastName?: string): string => {
  const parts = (lastName ? [name, lastName] : name.split(" "))
    .map((part) => part.trim())
    .filter(Boolean);

  return parts
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

export const formatDateTime = (
  value: string | Date | null | undefined,
): string => {
  if (value === null || value === undefined || value === "") return "—";

  const date = typeof value === "string" ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

/**
 * Показывает время в локальном часовом поясе пользователя.
 * ISO-строка от API должна приходить в UTC.
 */
export const formatTime = (value: string | Date): string =>
  new Intl.DateTimeFormat("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(typeof value === "string" ? new Date(value) : value);

export const formatRelativeTime = (value: string | Date): string => {
  const date = typeof value === "string" ? new Date(value) : value;
  const diffMinutes = Math.floor((Date.now() - date.getTime()) / 60_000);

  if (diffMinutes < 1) return "только что";
  if (diffMinutes < 60) return `${diffMinutes} мин назад`;

  const diffHours = Math.floor(diffMinutes / 60);

  if (diffHours < 24) return `${diffHours} ч назад`;

  const diffDays = Math.floor(diffHours / 24);

  if (diffDays === 1) return "вчера";
  if (diffDays < 7) return `${diffDays} дн назад`;

  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
  }).format(date);
};

/**
 * Переводит локальное время из формы или Date в UTC ISO 8601.
 * Именно в таком виде даты отправляются на бэкенд.
 */
export const toUtcIsoString = (value: string | Date): string =>
  new Date(value).toISOString();
