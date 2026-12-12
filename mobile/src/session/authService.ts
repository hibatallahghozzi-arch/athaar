import { HttpError, http, isBackendConfigured, setToken } from "../api/httpClient";

/**
 * Login boundary. Without EXPO_PUBLIC_API_URL nothing is called and the answer is the honest "unavailable".
 * With it, the REAL backend decides the role. Only the backend role "family" (parent/guardian) has a mobile
 * portal today; any other valid account is refused ("unavailable") and its token dropped. The UI never picks a role.
 */
export type LoginResult = { status: "ok"; role: "parent" } | { status: "invalid" } | { status: "unavailable" };

export async function login(email: string, password: string): Promise<LoginResult> {
  if (!isBackendConfigured()) return { status: "unavailable" };
  try {
    const t = await http.login(email, password);
    if (t.role !== "family") { setToken(null); return { status: "unavailable" }; }
    setToken(t.access_token, t.display_name);
    return { status: "ok", role: "parent" };
  } catch (e) {
    return e instanceof HttpError && (e.status === 401 || e.status === 423) ? { status: "invalid" } : { status: "unavailable" };
  }
}
