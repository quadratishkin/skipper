import { describe, expect, it } from "vitest";

import { getMyReport, getMyReports } from "./reports";

describe("reports API (mock)", () => {
  it("возвращает мои жалобы и детали обращения", async () => {
    const reports = await getMyReports();

    expect(reports.length).toBeGreaterThan(0);

    const target = reports[0];

    if (!target) throw new Error("Нет моих жалоб");

    expect(target.id).toBeTypeOf("number");

    const report = await getMyReport(target.id);

    expect(report.id).toBe(target.id);
    expect(typeof report.reason).toBe("string");
    expect(report.decision === null || report.decision !== undefined).toBe(
      true,
    );
  });
});
