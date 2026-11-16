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

export const formatDateTime = (value: string | Date): string =>
  new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(typeof value === "string" ? new Date(value) : value);

/**
 * Показывает время в локальном часовом поясе пользователя.
 * ISO-строка от API должна приходить в UTC.
 */
export const formatTime = (value: string | Date): string =>
  new Intl.DateTimeFormat("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(typeof value === "string" ? new Date(value) : value);

/**
 * Переводит локальное время из формы или Date в UTC ISO 8601.
 * Именно в таком виде даты отправляются на бэкенд.
 */
export const toUtcIsoString = (value: string | Date): string =>
  new Date(value).toISOString();
