import { FSI, PDI, isolate } from "../src/logic/bidi";
import { computeProgress } from "../src/logic/progress";
import { greetingKey } from "../src/logic/greeting";
import { parseTagged } from "../src/logic/tagline";
import { validateLogin } from "../src/logic/validation";
import { dayDiff, formatDate, formatTime, relativeDay } from "../src/logic/dates";
import { buildDemoParentDashboard } from "../src/mock/demoParent";
import { login } from "../src/session/authService";

describe("bidi helper", () => {
  it("wraps text in FSI..PDI", () => {
    expect(isolate("Élève")).toBe(`${FSI}Élève${PDI}`);
    expect(isolate("تلميذ")).toBe("⁨تلميذ⁩");
  });
  it("stringifies non-strings", () => expect(isolate(12)).toBe(`${FSI}12${PDI}`));
});

describe("progress logic", () => {
  it("is 'none' (never 0%) with no recorded actions", () => {
    expect(computeProgress(0, 0)).toEqual({ kind: "none" });
    expect(computeProgress(3, 0)).toEqual({ kind: "none" });
    expect(computeProgress(NaN, 5)).toEqual({ kind: "none" });
  });
  it("computes the rounded percentage from completed/total", () => {
    expect(computeProgress(4, 5)).toEqual({ kind: "value", pct: 80, completed: 4, total: 5 });
    expect(computeProgress(2, 6)).toMatchObject({ pct: 33 });
    expect(computeProgress(0, 4)).toMatchObject({ kind: "value", pct: 0 }); // 0 of 4 recorded is real data, unlike 0 of 0
  });
  it("clamps out-of-range values", () => {
    expect(computeProgress(9, 5)).toMatchObject({ pct: 100, completed: 5 });
    expect(computeProgress(-2, 5)).toMatchObject({ pct: 0, completed: 0 });
  });
  it("demo data: child B has no recorded actions and so shows 'none'", () => {
    const [a, b, c] = buildDemoParentDashboard().children;
    expect(computeProgress(a.actionsCompleted, a.actionsTotal)).toMatchObject({ pct: 80 });
    expect(computeProgress(b.actionsCompleted, b.actionsTotal)).toEqual({ kind: "none" });
    expect(computeProgress(c.actionsCompleted, c.actionsTotal)).toMatchObject({ pct: 33 });
  });
});

describe("greeting", () => {
  it.each([[0, "Morning"], [11, "Morning"], [12, "Afternoon"], [17, "Afternoon"], [18, "Evening"], [23, "Evening"]])("hour %i", (h, k) =>
    expect(greetingKey(h as number)).toBe(`login.greet${k}`));
});

describe("tagline parser", () => {
  it("splits tagged segments", () => {
    expect(parseTagged("Chaque <k1>élève</k1> compte. Chaque <k2>parcours</k2> mérite.")).toEqual([
      { text: "Chaque " }, { text: "élève", tag: "k1" }, { text: " compte. Chaque " }, { text: "parcours", tag: "k2" }, { text: " mérite." }]);
  });
  it("returns plain text when untagged", () => expect(parseTagged("abc")).toEqual([{ text: "abc" }]));
});

describe("login validation + honest auth", () => {
  it("flags empty and malformed fields", () => {
    expect(validateLogin("", "")).toEqual({ email: "emailRequired", password: "passwordRequired" });
    expect(validateLogin("nope", "x")).toEqual({ email: "emailInvalid" });
    expect(validateLogin(" a@b.tn ", "x")).toEqual({});
  });
  it("never authenticates: always 'unavailable'", async () => {
    await expect(login("a@b.tn", "secret")).resolves.toEqual({ status: "unavailable" });
  });
});

describe("dates", () => {
  const now = new Date(2026, 11, 12, 10, 0);
  const labels = { today: "T", tomorrow: "Tm", yesterday: "Y" };
  it("dayDiff counts calendar days", () => {
    expect(dayDiff(new Date(2026, 11, 12, 23, 59).toISOString(), now)).toBe(0);
    expect(dayDiff(new Date(2026, 11, 13, 0, 1).toISOString(), now)).toBe(1);
    expect(dayDiff(new Date(2026, 11, 11, 9).toISOString(), now)).toBe(-1);
  });
  it("relativeDay uses labels near today, dates otherwise", () => {
    expect(relativeDay(new Date(2026, 11, 13, 9).toISOString(), "fr", labels, now)).toBe("Tm");
    expect(relativeDay(new Date(2026, 11, 20, 9).toISOString(), "fr", labels, now)).toBe("20 déc. 2026");
    expect(relativeDay(new Date(2026, 11, 20, 9).toISOString(), "ar", labels, now)).toBe("20 ديسمبر 2026");
  });
  it("24-hour time with Latin digits", () => {
    expect(formatTime(new Date(2026, 0, 5, 14, 5).toISOString())).toBe("14:05");
    expect(formatDate(new Date(2026, 0, 5).toISOString(), "fr")).toBe("5 janv. 2026");
  });
});
