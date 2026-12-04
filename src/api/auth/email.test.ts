import { describe, expect, it } from "vitest";

import { ApiError } from "../ApiError";
import { getAuthFlowErrorMessage } from "./email";

describe("getAuthFlowErrorMessage", () => {
  it("переводит известный код ошибки", () => {
    expect(
      getAuthFlowErrorMessage(
        new ApiError("invalid_reset_token", "Invalid token"),
        "fallback",
      ),
    ).toBe("Ссылка недействительна или устарела.");
  });

  it("возвращает fallback для неизвестной ошибки", () => {
    expect(
      getAuthFlowErrorMessage(
        new ApiError("unknown_error", "Unknown"),
        "fallback",
      ),
    ).toBe("Unknown");
    expect(getAuthFlowErrorMessage(new Error("boom"), "fallback")).toBe(
      "fallback",
    );
  });
});
