import { ApiError } from "./ApiError";
import { getApiErrorMessage } from "./apiErrorMessage";
import { authFetch } from "./auth";
import { parseJsonResponse } from "./parseJsonResponse";
import { REVIEW_TEXT_MAX_LENGTH } from "../constants/values";
import { USE_MOCKS } from "../mocks/config";
import { createMockReview } from "../mocks/reviews";
import type { ProfileReview, ReviewAuthor } from "../types/review";

export type CreateReviewRequest = {
  consultation_id: number;
  rating: number;
  text?: string | null;
};

const isReviewAuthor = (value: unknown): value is ReviewAuthor => {
  if (typeof value !== "object" || value === null) return false;

  const author = value as Partial<ReviewAuthor>;

  return (
    typeof author.id === "number" &&
    typeof author.name === "string" &&
    typeof author.last_name === "string" &&
    (author.avatar_url === null || typeof author.avatar_url === "string")
  );
};

const isReview = (value: unknown): value is ProfileReview => {
  if (typeof value !== "object" || value === null) return false;

  const review = value as Partial<ProfileReview>;

  return (
    typeof review.id === "number" &&
    typeof review.mentor_id === "number" &&
    isReviewAuthor(review.author) &&
    typeof review.rating === "number" &&
    review.rating >= 1 &&
    review.rating <= 5 &&
    (review.text === null || typeof review.text === "string") &&
    typeof review.created_at === "string"
  );
};

export const createReview = async (
  payload: CreateReviewRequest,
): Promise<ProfileReview> => {
  const rating = payload.rating;
  const text = payload.text?.trim() || null;

  if (
    !Number.isInteger(payload.consultation_id) ||
    payload.consultation_id <= 0
  ) {
    throw new ApiError("validation_error", "Некорректная консультация.");
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ApiError("validation_error", "Поставьте оценку от 1 до 5.");
  }

  if (text !== null && text.length > REVIEW_TEXT_MAX_LENGTH) {
    throw new ApiError(
      "validation_error",
      `Комментарий не должен превышать ${REVIEW_TEXT_MAX_LENGTH} символов.`,
    );
  }

  if (USE_MOCKS) {
    const review = createMockReview({
      consultation_id: payload.consultation_id,
      rating,
      text,
    });

    if (!review) {
      throw new ApiError(
        "conflict",
        "Отзыв по этой консультации уже оставлен.",
      );
    }

    return review;
  }

  const response = await authFetch("/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      consultation_id: payload.consultation_id,
      rating,
      text,
    } satisfies CreateReviewRequest),
  });

  return parseJsonResponse(response, isReview);
};

const REVIEW_ERROR_MESSAGES: Record<string, string> = {
  conflict: "Отзыв по этой консультации уже оставлен.",
  consultation_not_completed:
    "Оставить отзыв можно после завершения консультации.",
  forbidden: "Оставить отзыв может только клиент консультации.",
  not_found: "Консультация не найдена.",
};

export const getCreateReviewErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    const knownMessage = REVIEW_ERROR_MESSAGES[error.code];

    if (knownMessage) return knownMessage;
  }

  return getApiErrorMessage(error, "Не удалось отправить отзыв.");
};
