import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setToken } from "../../api/httpClient";
import i18n from "../../i18n";

const api = vi.hoisted(() => ({
  myCases: vi.fn(), caseDetail: vi.fn(), summary: vi.fn(), alerts: vi.fn(), decide: vi.fn(),
  myActions: vi.fn(), updateAction: vi.fn(), myQuestionnaires: vi.fn(), answer: vi.fn(),
}));
vi.mock("../../api/staffApi", () => ({ staffApi: api }));
import { StaffPortal } from "./StaffPortal";

const caseRow = (id: string, priority: string, status: string) => ({ id, student_id: `STU-${id.slice(-1)}`, status, priority, support_classes: ["learning"], summary: `Résumé ${id}`, opening_reason: "", owner: "CM-01", created_at: "2026-11-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z" });
const detail = (status: string, plan: unknown = null) => ({ ...caseRow("CASE-1", "high", status), student: { id: "STU-1", grade: "L2", campus: "Tunis" }, classification: [], missing_information: [], signals: [], questionnaires: [], factors: [], plan, progress_reports: [], validations: [] });
const open = (path: string) => render(<I18nextProvider i18n={i18n}><MemoryRouter initialEntries={[path]}><Routes>
  <Route path="portal/staff/*" element={<StaffPortal />} /><Route path="login" element={<p>login page</p>} /></Routes></MemoryRouter></I18nextProvider>);

describe("Staff portal", () => {
  beforeEach(() => { Object.values(api).forEach((f) => f.mockReset()); });
  afterEach(() => setToken(null));

  it("refuses anonymous visitors and non-staff roles", () => {
    open("/portal/staff"); expect(screen.getByText("login page")).toBeInTheDocument();
    setToken("T", "Famille", "parent", "FAM-1", "family"); open("/portal/staff");
    expect(screen.getAllByText("login page").length).toBeGreaterThan(0);
    expect(api.myCases).not.toHaveBeenCalled();
  });

  describe("reviewer (case manager)", () => {
    beforeEach(() => {
      setToken("T", "Case manager 1", "staff", "CM-01", "case_manager");
      api.myCases.mockResolvedValue([caseRow("CASE-1", "low", "active"), caseRow("CASE-2", "urgent", "plan_pending_approval")]);
      api.summary.mockResolvedValue({ total_cases: 2, by_status: {}, pending_locks: [{ case_id: "CASE-2", lock: 3, priority: "urgent" }, { case_id: "CASE-9", lock: 1, priority: "low" }] });
      api.alerts.mockResolvedValue({ urgent_cases: ["CASE-2"], overdue_actions: [] });
    });

    it("counts only MY cases for the decisions waiting (another reviewer's lock is ignored)", async () => {
      open("/portal/staff");
      expect(await screen.findByRole("heading", { name: /Bonjour\s+Case manager 1/ })).toBeInTheDocument();
      const s = within(await screen.findByRole("region", { name: "Résumé" }));
      expect(s.getByText("Décisions en attente").previousSibling).toHaveTextContent("1");
      expect(s.getByText("Cas urgents").previousSibling).toHaveTextContent("1");
      expect(screen.getByText("Aucune action en retard.")).toBeInTheDocument();
    });

    it("lists cases most urgent first and shows only the pseudonymous student id", async () => {
      open("/portal/staff/cases");
      const items = within(await screen.findByRole("list", { name: "Cas" })).getAllByRole("listitem");
      expect(items[0]).toHaveTextContent("CASE-2"); expect(items[1]).toHaveTextContent("CASE-1");
      expect(items[0]).toHaveTextContent("STU-2");
    });

    it("lock 3: approval is blocked for a plan that failed validation and no request is sent", async () => {
      api.caseDetail.mockResolvedValue(detail("plan_pending_approval", { id: 7, version: 3, status: "needs_revision", objectives: ["x"], correction_loops: 2,
        validation_report: { checks: [{ rule_id: "R5_no_diagnosis_no_stigma", passed: false, message: "terme interdit" }] }, actions: [], matches: [] }));
      open("/portal/staff/cases/CASE-1");
      const user = userEvent.setup();
      const approve = await screen.findByRole("button", { name: "Approuver" });
      expect(approve).toBeDisabled();
      expect(screen.getByText(/Approbation impossible/)).toHaveTextContent("R5_no_diagnosis_no_stigma");
      await user.type(screen.getByLabelText("Raison"), "On valide quand même");
      await user.click(approve);
      expect(api.decide).not.toHaveBeenCalled();
      expect(screen.getByRole("button", { name: "Demander une modification" })).toBeEnabled();   // takeover = modify or reject
      expect(screen.getByRole("button", { name: "Rejeter" })).toBeEnabled();
    });

    it("lock 3: a validated plan is approved with the plan id as target; the reviewer identity is never sent", async () => {
      api.caseDetail.mockResolvedValue(detail("plan_pending_approval", { id: 7, version: 1, status: "validated", objectives: ["x"], correction_loops: 0, validation_report: { checks: [] }, actions: [], matches: [] }));
      api.decide.mockResolvedValue({ case_id: "CASE-1", lock: 3, decision: "approve", new_status: "active", message: "ok" });
      open("/portal/staff/cases/CASE-1");
      await userEvent.setup().click(await screen.findByRole("button", { name: "Approuver" }));
      expect(api.decide).toHaveBeenCalledWith("CASE-1", 3, { decision: "approve", target_id: 7, reason: "" });
      expect(await screen.findByText(/Décision enregistrée/)).toBeInTheDocument();
    });

    it("a decision that needs a reason is not sent without one", async () => {
      api.caseDetail.mockResolvedValue(detail("cause_analysis_pending"));
      open("/portal/staff/cases/CASE-1");
      const user = userEvent.setup();
      await user.click(await screen.findByRole("button", { name: "Rejeter" }));
      expect(api.decide).not.toHaveBeenCalled();
      expect(screen.getByText(/raison écrite est obligatoire/)).toBeInTheDocument();
      await user.type(screen.getByLabelText("Raison"), "Analyse incohérente");
      api.decide.mockResolvedValue({ case_id: "CASE-1", lock: 2, decision: "reject", new_status: "responses_complete", message: "" });
      await user.click(screen.getByRole("button", { name: "Rejeter" }));
      expect(api.decide).toHaveBeenCalledWith("CASE-1", 2, { decision: "reject", target_id: null, reason: "Analyse incohérente" });
    });

    it("shows the backend refusal text instead of pretending it worked", async () => {
      api.caseDetail.mockResolvedValue(detail("cause_analysis_pending"));
      api.decide.mockRejectedValue(new Error("Le cas est en statut planning, verrou 2 impossible maintenant"));
      open("/portal/staff/cases/CASE-1");
      await userEvent.setup().click(await screen.findByRole("button", { name: "Approuver" }));
      expect(await screen.findByText(/verrou 2 impossible/)).toBeInTheDocument();
    });

    it("offers no decision when nothing is due", async () => {
      api.caseDetail.mockResolvedValue(detail("active"));
      open("/portal/staff/cases/CASE-1");
      await screen.findByRole("heading", { name: "CASE-1" });
      expect(screen.queryByRole("button", { name: /Approuver|Rejeter|Clôturer/ })).not.toBeInTheDocument();
      expect(screen.getByText(/Aucune décision humaine n'est attendue/)).toBeInTheDocument();
    });

    it("does not expose the doer pages to a reviewer", () => { open("/portal/staff/actions"); expect(api.myActions).not.toHaveBeenCalled(); });
  });

  describe("teacher / support staff", () => {
    beforeEach(() => {
      setToken("T", "Enseignant T-03", "teacher", "T-03", "teacher");
      api.myActions.mockResolvedValue([
        { id: 1, case_id: "CASE-2", title: "Tutorat écrit", description: "", owner_name: "T-03", due_date: "2020-01-01", indicator: "Moyenne", target: "> 10", status: "in_progress" },
        { id: 2, case_id: "CASE-2", title: "Point hebdo", description: "", owner_name: "T-03", due_date: null, indicator: null, target: null, status: "completed" }]);
      api.myQuestionnaires.mockResolvedValue([{ id: 5, case_id: "CASE-2", language: "fr", purpose: "Conditions en classe", status: "sent",
        questions: [{ id: "q1", text: "Le trajet a changé ?", answer_type: "yes_no", options: [], allow_dont_know: true, allow_prefer_not_to_answer: true },
                    { id: "q2", text: "Précisez", answer_type: "free_text", options: [], allow_dont_know: true, allow_prefer_not_to_answer: true }] }]);
    });

    it("home counts open actions, late actions and questionnaires from the real lists", async () => {
      open("/portal/staff");
      const s = within(await screen.findByRole("region", { name: "Résumé" }));
      expect(s.getByText("Mes actions").previousSibling).toHaveTextContent("1");   // the completed one is not open
      expect(s.getByText("En retard").previousSibling).toHaveTextContent("1");
      expect(s.getByText("Questionnaires à remplir").previousSibling).toHaveTextContent("1");
      expect(api.myCases).not.toHaveBeenCalled();                                   // no reviewer data for a teacher
    });

    it("updates an action status through the real PATCH, then reloads", async () => {
      api.updateAction.mockResolvedValue({});
      open("/portal/staff/actions");
      const user = userEvent.setup();
      const selects = await screen.findAllByLabelText("Statut");
      await user.selectOptions(selects[0], "completed");
      expect(api.updateAction).toHaveBeenCalledWith(1, "completed");
      expect(await screen.findByText("Mis à jour.")).toBeInTheDocument();
      expect(api.myActions.mock.calls.length).toBeGreaterThanOrEqual(2);
    });

    it("sends answers including 'I don't know' as a real answer, with the label from the session", async () => {
      api.answer.mockResolvedValue({ status: "answered", complete: true, missing: [] });
      open("/portal/staff/questionnaires");
      const user = userEvent.setup();
      await user.selectOptions(await screen.findByLabelText("Le trajet a changé ?"), "Je ne sais pas");
      await user.type(screen.getByLabelText("Précisez"), "Plutôt long");
      await user.click(screen.getByRole("button", { name: "Envoyer mes réponses" }));
      expect(api.answer).toHaveBeenCalledWith(5, "staff:T-03", [
        { question_id: "q1", value: "", dont_know: true, prefer_not_to_answer: false },
        { question_id: "q2", value: "Plutôt long", dont_know: false, prefer_not_to_answer: false }]);
    });

    it("does not send an empty questionnaire", async () => {
      open("/portal/staff/questionnaires");
      await userEvent.setup().click(await screen.findByRole("button", { name: "Envoyer mes réponses" }));
      expect(api.answer).not.toHaveBeenCalled();
    });

    it("does not expose the reviewer pages to a teacher", () => { open("/portal/staff/cases"); expect(api.myCases).not.toHaveBeenCalled(); });
  });
});
