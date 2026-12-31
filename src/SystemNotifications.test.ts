import { describe, expect, it } from "vitest";
import {
  daysUntilAnnualDate,
  formatLockCountdown,
  notificationContent,
} from "./SystemNotifications";

describe("lock screen annual countdown", () => {
  it("calculates days until the next annual occurrence across date changes", () => {
    expect(daysUntilAnnualDate("2026-10-22", "01-01")).toBe(71);
    expect(daysUntilAnnualDate("2026-11-01", "01-01")).toBe(61);
    expect(daysUntilAnnualDate("2026-12-31", "01-01")).toBe(1);
    expect(daysUntilAnnualDate("2027-01-01", "01-01")).toBe(0);
    expect(daysUntilAnnualDate("2027-01-02", "01-01")).toBe(364);
    expect(daysUntilAnnualDate("2028-01-02", "01-01")).toBe(365);
  });

  it("formats countdown notification text for future days and same day", () => {
    const countdown = { app: "日历", label: "生日01/01", date: "01-01" };
    expect(formatLockCountdown(countdown, "2026-10-22")).toBe(
      "日历: 距离 生日01/01 还有 71 天",
    );
    expect(formatLockCountdown(countdown, "2027-01-01")).toBe(
      "日历: 今天是 生日01/01",
    );
    expect(formatLockCountdown(undefined, "2026-10-22")).toBeNull();
  });

  it("maps calendar countdown notification to the calendar app icon", () => {
    const parsed = notificationContent("日历: 距离 生日01/01 还有 71 天", [
      {
        id: "calendar",
        name: "日历",
        installed: true,
        visible: true,
        dock: false,
        folder: "",
        icon: "",
      },
    ]);
    expect(parsed).toEqual({
      title: "日历",
      body: "距离 生日01/01 还有 71 天",
      appId: "calendar",
    });
  });
});
