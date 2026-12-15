/**
 * Доменные лимиты и значения, которые используются в нескольких местах.
 *
 * Локальные UI-константы (размер пагинации, задержки анимаций и т.п.)
 * остаются рядом со своими компонентами.
 */

export const MIN_PASSWORD_LENGTH = 8;

export const DISPUTE_REASON_MAX_LENGTH = 1000;
export const REPORT_REASON_MAX_LENGTH = 2000;
export const REPORT_DECISION_COMMENT_MAX_LENGTH = 2000;
export const REVIEW_REPORT_REASON_MAX_LENGTH = 2000;
export const REVIEW_TEXT_MAX_LENGTH = 3000;
export const CONSULTATION_REASON_MAX_LENGTH = 1000;
export const ADMIN_COMMENT_MAX_LENGTH = 3000;
export const CHAT_MESSAGE_MAX_LENGTH = 3000;
export const MODERATION_REASON_MAX_LENGTH = 1000;

export const TITLE_MAX_LENGTH = 200;
export const MARKDOWN_TEXT_MAX_LENGTH = 5500;
export const OFFER_DURATION_MAX_MINUTES = 1440;
export const SESSIONS_MAX_COUNT = 100;
export const PRICE_MAX_KOPECKS = 2_147_483_647;

export const PROFILE_CONTACTS_MAX_COUNT = 30;
export const PROFILE_HELP_TOPICS_MAX_COUNT = 20;
export const PROFILE_WORK_EXPERIENCES_MAX_COUNT = 20;

export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
export const AVATAR_ALLOWED_TYPES = ["image/jpeg", "image/png"];
export const AVATAR_MAX_DIMENSION = 4096;
export const AVATAR_MAX_PIXELS = 4_000_000;

export const MENTOR_APPLICATION_MIN_AGE = 14;
