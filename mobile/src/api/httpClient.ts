/**
 * Minimal HTTP client for athar-backend (FastAPI). Copied/adapted from the web client (no shared code).
 * Enabled only when EXPO_PUBLIC_API_URL is set (e.g. http://192.168.1.20:8000 on a phone; http://10.0.2.2:8000
 * for the Android emulator; http://localhost:8000 for iOS simulator / Expo web).
 * The token lives in MEMORY only: closing the app signs the user out (the backend has no refresh endpoint,
 * human tokens last 15 min), so a 401 must send the user back to the login screen.
 */
export interface TokenOut { access_token: string; token_type: string; expires_in: number; user_id: string; role: string; display_name: string; student_id?: string | null; home: string }

/** GET /me/student (untyped in the backend's openapi.json). Shape from contracts/examples/me_student_*.json. */
export interface MyStudent {
  student: { id: string; language: string; grade?: string; campus?: string; consents: Record<string, boolean> };
  cases: { id: string; status: string; opened: string }[];
  approved_plans: { case_id: string; objectives: string[]; approved_at: string; actions: { title: string; status: string; due_date: string | null }[] }[];
  questionnaires_to_answer: { id: number; case_id: string; language: string; purpose: string; questions: unknown[]; status: string }[];
}

export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }

export const apiBase = () => (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/$/, "");
export const isBackendConfigured = () => apiBase() !== "";

let token: string | null = null;
let displayName = "";
export const setToken = (t: string | null, name = "") => { token = t; displayName = t ? name : ""; };
export const currentDisplayName = () => displayName;
export const hasToken = () => token !== null;

/** Called when an authenticated request gets 401 (token expired after 15 min; the backend has no refresh). The token is already cleared. */
const listeners = new Set<() => void>();
export function onUnauthorized(cb: () => void): () => void { listeners.add(cb); return () => { listeners.delete(cb); }; }

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const base = apiBase();
  if (!base) throw new HttpError(0, "EXPO_PUBLIC_API_URL is not set");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(base + path, { ...init, headers });
  if (!res.ok) {
    if (res.status === 401 && token) { setToken(null); listeners.forEach((cb) => cb()); }
    let detail = res.statusText;
    try { const j = await res.json(); if (typeof j.detail === "string") detail = j.detail; } catch { /* not JSON */ }
    throw new HttpError(res.status, detail);
  }
  return (await res.json()) as T;
}

export const http = {
  login: (email: string, password: string) => request<TokenOut>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  getMyStudent: () => request<MyStudent>("/me/student"),
};
