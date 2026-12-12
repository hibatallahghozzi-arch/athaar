import { http, setToken, hasToken, isBackendConfigured, onUnauthorized } from "../src/api/httpClient";
import { parentDashboardFromBackend } from "../src/api/parentFromBackend";
import type { MyStudent } from "../src/api/httpClient";
import { login } from "../src/session/authService";

const tok = (role: string) => ({ access_token: "T", token_type: "bearer", expires_in: 900, user_id: "u", role, display_name: "Fam", student_id: "STU-1", home: "/" });
const reply = (status: number, body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
const base: MyStudent = { student: { id: "STU-0002", language: "ar", grade: "L2", campus: "Tunis", consents: {} }, cases: [], approved_plans: [], questionnaires_to_answer: [] };

describe("backend connection (mobile)", () => {
  const fetchMock = jest.fn();
  beforeEach(() => { process.env.EXPO_PUBLIC_API_URL = "http://api.test/"; global.fetch = fetchMock as unknown as typeof fetch; setToken(null); });
  afterEach(() => { delete process.env.EXPO_PUBLIC_API_URL; fetchMock.mockReset(); });

  it("without EXPO_PUBLIC_API_URL: no network call, honest 'unavailable'", async () => {
    delete process.env.EXPO_PUBLIC_API_URL;
    expect(isBackendConfigured()).toBe(false);
    await expect(login("a@b.tn", "x")).resolves.toEqual({ status: "unavailable" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("family account -> parent, token kept and sent as Bearer", async () => {
    fetchMock.mockReturnValueOnce(reply(200, tok("family"))).mockReturnValueOnce(reply(200, base));
    await expect(login("a@b.tn", "x")).resolves.toEqual({ status: "ok", role: "parent" });
    expect(fetchMock.mock.calls[0][0]).toBe("http://api.test/auth/login");
    await http.getMyStudent();
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe("Bearer T");
  });
  it("other roles (agent, case_manager, admin...) are refused and no token is kept", async () => {
    for (const r of ["agent", "case_manager", "admin", "teacher"]) {
      fetchMock.mockReturnValueOnce(reply(200, tok(r)));
      await expect(login("a", "b")).resolves.toEqual({ status: "unavailable" });
      expect(hasToken()).toBe(false);
    }
  });
  it("401/423 -> invalid; network error -> unavailable", async () => {
    fetchMock.mockReturnValueOnce(reply(401, { detail: "bad" })).mockReturnValueOnce(reply(423, { detail: "locked" })).mockRejectedValueOnce(new TypeError("net"));
    await expect(login("a", "b")).resolves.toEqual({ status: "invalid" });
    await expect(login("a", "b")).resolves.toEqual({ status: "invalid" });
    await expect(login("a", "b")).resolves.toEqual({ status: "unavailable" });
  });
});

describe("parentDashboardFromBackend", () => {
  it("no plan -> no progress data and not demo", () => {
    const d = parentDashboardFromBackend("Fam", base);
    expect(d.isDemo).toBe(false);
    expect(d.children[0]).toMatchObject({ actionsTotal: 0, roadmap: "none", name: "STU-0002" });
  });
  it("progress from recorded action statuses", () => {
    const d = parentDashboardFromBackend("Fam", { ...base, cases: [{ id: "C", status: "active", opened: "2026-01-01" }],
      approved_plans: [{ case_id: "C", objectives: [], approved_at: "2026-02-01", actions: [{ title: "a", status: "completed", due_date: null }, { title: "b", status: "not_started", due_date: null }] }] });
    expect(d.children[0]).toMatchObject({ actionsCompleted: 1, actionsTotal: 2, roadmap: "approved", status: "in_support" });
  });
});

describe("expired session (401 with a token)", () => {
  it("clears the token and notifies listeners", async () => {
    process.env.EXPO_PUBLIC_API_URL = "http://api.test";
    const f = jest.fn().mockReturnValueOnce(reply(200, tok("family"))).mockReturnValueOnce(reply(401, { detail: "Jeton expiré" }));
    global.fetch = f as unknown as typeof fetch;
    await login("a", "b");
    expect(hasToken()).toBe(true);
    const cb = jest.fn(); const off = onUnauthorized(cb);
    await expect(http.getMyStudent()).rejects.toMatchObject({ status: 401 });
    expect(hasToken()).toBe(false); expect(cb).toHaveBeenCalledTimes(1);
    off(); delete process.env.EXPO_PUBLIC_API_URL;
  });
});
