import { describe, expect, it } from "vitest";
import { byPriority, isOverdue, isReviewer, pendingLock } from "./staffLogic";
import type { CaseDetail } from "./staffApi";

const base = (over: Partial<CaseDetail>): CaseDetail => ({
  id: "CASE-1", student_id: "STU-1", status: "new_case", priority: "medium", support_classes: [], summary: "", opening_reason: "", owner: null,
  created_at: "2026-01-01", updated_at: "2026-01-01", student: null, classification: [], missing_information: [], signals: [], questionnaires: [], factors: [],
  plan: null, progress_reports: [], validations: [], ...over,
});
const plan = (status: string, checks: { rule_id: string; passed: boolean; message: string }[] = []) =>
  ({ id: 7, version: 1, status, objectives: [], correction_loops: 0, validation_report: { checks }, actions: [], matches: [] });

describe("pendingLock (which human decision is due)", () => {
  it("lock 1 targets the draft questionnaire; nothing is due without a draft", () => {
    const q = { id: 3, case_id: "CASE-1", respondent_type: "family", purpose: "p", status: "draft", questions: [], answers: [], language: "fr" };
    expect(pendingLock(base({ status: "survey_pending_approval", questionnaires: [q] }))).toMatchObject({ lock: 1, targetId: 3 });
    expect(pendingLock(base({ status: "survey_pending_approval" }))).toBeNull();
  });
  it("lock 2 offers approve / more_info / reject", () =>
    expect(pendingLock(base({ status: "cause_analysis_pending" }))!.options.map((o) => o.id)).toEqual(["approve", "more_info", "reject"]));
  it("lock 3: approve is available ONLY for a plan the validator marked validated", () => {
    const ok = pendingLock(base({ status: "plan_pending_approval", plan: plan("validated") }))!;
    expect(ok.targetId).toBe(7);
    expect(ok.options.find((o) => o.id === "approve")!.blockedBy).toBeUndefined();
  });
  it("lock 3: a plan that failed validation cannot be approved, whatever the reason; it lists the failed rules", () => {
    const l = pendingLock(base({ status: "plan_pending_approval", plan: plan("needs_revision", [
      { rule_id: "R2_owner_and_due_date", passed: false, message: "x" }, { rule_id: "R3_measurable_indicator", passed: true, message: "ok" }]) }))!;
    expect(l.options.find((o) => o.id === "approve")!.blockedBy).toEqual(["R2_owner_and_due_date"]);
    expect(l.options.map((o) => o.id)).toEqual(["approve", "modify", "reject"]);          // takeover = modify or reject
  });
  it("lock 4 targets the latest progress report", () => {
    const r = (id: number) => ({ id, evolution: "progress", proposal: "maintain", actions_completed: 1, actions_total: 2, summary: "", created_at: "" });
    expect(pendingLock(base({ status: "follow_up_review", progress_reports: [r(1), r(5)] }))).toMatchObject({ lock: 4, targetId: 5 });
  });
  it("nothing is due while agents or answers are pending, or once closed", () => {
    for (const s of ["new_case", "needs_investigation", "surveys_sent", "incomplete_responses", "responses_complete", "planning", "active", "closed", "routine_monitoring"] as const)
      expect(pendingLock(base({ status: s }))).toBeNull();
  });
  it("reasons are required exactly where the backend requires them", () => {
    const all = [...(pendingLock(base({ status: "cause_analysis_pending" }))!.options), ...(pendingLock(base({ status: "follow_up_review" }))!.options)];
    expect(Object.fromEntries(all.map((o) => [o.id, o.needsReason]))).toEqual({ approve: false, more_info: true, reject: true, maintain: false, adapt: true, close: true });
  });
});

describe("helpers", () => {
  it("isReviewer follows the backend role names", () => {
    expect(["case_manager", "authorized_reviewer"].every(isReviewer)).toBe(true);
    expect(["teacher", "support_staff", "admin", null].some((r) => isReviewer(r))).toBe(false);
  });
  it("sorts most urgent first", () => expect(byPriority([{ priority: "low" as const }, { priority: "urgent" as const }, { priority: "medium" as const }]).map((x) => x.priority)).toEqual(["urgent", "medium", "low"]));
  it("an action is late only when past due and still open", () => {
    const today = new Date(2026, 5, 10);
    expect(isOverdue({ due_date: "2026-06-09", status: "in_progress" }, today)).toBe(true);
    expect(isOverdue({ due_date: "2026-06-10", status: "in_progress" }, today)).toBe(false);   // due today is not late
    expect(isOverdue({ due_date: "2026-06-01", status: "completed" }, today)).toBe(false);
    expect(isOverdue({ due_date: "2026-06-01", status: "cancelled" }, today)).toBe(false);
    expect(isOverdue({ due_date: null, status: "not_started" }, today)).toBe(false);
  });
});
