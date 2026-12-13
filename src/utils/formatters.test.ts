import { describe, expect, it } from "vitest";

import { formatPersonName, formatWorkPeriodNumeric } from "./formatters";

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

describe("formatWorkPeriodNumeric", () => {
  it("форматирует период в числовом виде", () => {
    expect(formatWorkPeriodNumeric("2021-03", "2024-06")).toBe(
      "03.2021 — 06.2024",
    );
  });

  it("подставляет текущий период без даты окончания", () => {
    expect(formatWorkPeriodNumeric("2021-03")).toBe(
      "03.2021 — по настоящее время",
    );
  });

  it("возвращает только дату окончания, если нет даты начала", () => {
    expect(formatWorkPeriodNumeric("", "2024-06")).toBe("06.2024");
  });
});
