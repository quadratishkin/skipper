import { describe, expect, it } from "vitest";

import { formatPersonName } from "./formatters";

describe("formatPersonName", () => {
  it("склеивает имя и фамилию", () => {
    expect(formatPersonName("Иван", "Иванов")).toBe("Иван Иванов");
  });

  it("не оставляет лишних пробелов", () => {
    expect(formatPersonName("Иван", null)).toBe("Иван");
    expect(formatPersonName(undefined, "Иванов")).toBe("Иванов");
    expect(formatPersonName(null, null)).toBe("");
  });
});
