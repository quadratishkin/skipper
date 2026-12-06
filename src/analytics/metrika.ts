type YmFunction = {
  (...args: unknown[]): void;
  a?: unknown[][];
  l?: number;
};

declare global {
  interface Window {
    ym?: YmFunction;
  }
}

const METRIKA_ID = Number(import.meta.env.VITE_YANDEX_METRIKA_ID ?? 0);
const METRIKA_CONSENT_KEY = "yandex-metrika-consent";
const METRIKA_SCRIPT_URL = "https://mc.yandex.ru/metrika/tag.js";

export type MetrikaConsent = "accepted" | "declined";

export const isMetrikaConfigured =
  Number.isInteger(METRIKA_ID) && METRIKA_ID > 0;

let isMetrikaInitialized = false;

export const getMetrikaConsent = (): MetrikaConsent | null => {
  try {
    const value = window.localStorage.getItem(METRIKA_CONSENT_KEY);

    return value === "accepted" || value === "declined" ? value : null;
  } catch {
    return null;
  }
};

export const setMetrikaConsent = (consent: MetrikaConsent) => {
  try {
    window.localStorage.setItem(METRIKA_CONSENT_KEY, consent);
  } catch {
    // Если localStorage недоступен, аналитика просто не включится.
  }
};

const ensureYmStub = (): YmFunction => {
  if (window.ym) return window.ym;

  const ym = ((...args: unknown[]) => {
    (ym.a ??= []).push(args);
  }) as YmFunction;

  ym.l = Date.now();
  window.ym = ym;

  return ym;
};

export const initMetrika = () => {
  if (!isMetrikaConfigured || isMetrikaInitialized) return;

  isMetrikaInitialized = true;

  ensureYmStub();

  const script = document.createElement("script");
  script.async = true;
  script.src = METRIKA_SCRIPT_URL;
  document.head.appendChild(script);

  window.ym?.(METRIKA_ID, "init", {
    ssr: true,
    webvisor: true,
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
  });
};

const canTrack = () =>
  isMetrikaConfigured && getMetrikaConsent() === "accepted";

export const trackPageView = (url: string, title: string) => {
  if (!canTrack()) return;

  ensureYmStub();
  window.ym?.(METRIKA_ID, "hit", url, { title });
};

export const trackGoal = (goal: string, params?: Record<string, unknown>) => {
  if (!canTrack()) return;

  ensureYmStub();
  window.ym?.(METRIKA_ID, "reachGoal", goal, params);
};
