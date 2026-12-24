import { describe, expect, it } from "vitest";

import { ApiError } from "./ApiError";
import {
  createErrorMessageGetter,
  getMappedErrorMessage,
} from "./createErrorMessageGetter";

const MESSAGES = {
  invalid_credentials: "Неверный email или пароль",
};

describe("getMappedErrorMessage", () => {
  it("берёт сообщение из карты для известного кода", () => {
    expect(
      getMappedErrorMessage(
        new ApiError("invalid_credentials", "Invalid credentials"),
        MESSAGES,
        "fallback",
      ),
    ).toBe("Неверный email или пароль");
  });

  it("использует общее сообщение для известной типовой ошибки", () => {
    expect(
      getMappedErrorMessage(
        new ApiError("too_many_requests", "Too many requests"),
        MESSAGES,
        "fallback",
      ),
    ).toBe("Слишком много запросов. Попробуйте немного позже.");
  });

  it("возвращает текст неизвестной ApiError", () => {
    expect(
      getMappedErrorMessage(
        new ApiError("unknown_error", "Текст с сервера"),
        MESSAGES,
        "fallback",
      ),
    ).toBe("Текст с сервера");
  });

  it("возвращает fallback для обычной ошибки", () => {
    expect(getMappedErrorMessage(new Error("boom"), MESSAGES, "fallback")).toBe(
      "fallback",
    );
  });

  it("возвращает fallback для пустого текста ApiError", () => {
    expect(
      getMappedErrorMessage(
        new ApiError("unknown_error", ""),
        MESSAGES,
        "fallback",
      ),
    ).toBe("fallback");
  });
});

describe("createErrorMessageGetter", () => {
  it("создаёт геттер с собственной картой сообщений", () => {
    const getErrorMessage = createErrorMessageGetter(MESSAGES, "fallback");

    expect(
      getErrorMessage(new ApiError("invalid_credentials", "Invalid")),
    ).toBe("Неверный email или пароль");
    expect(getErrorMessage(new Error("boom"))).toBe("fallback");
  });
});
