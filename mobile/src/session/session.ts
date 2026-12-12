import { setToken } from "../api/httpClient";

/** Which data source the parent area uses: the labelled demo data, or the real backend after a real login. */
export type Mode = "demo" | "backend" | null;
let mode: Mode = null;
export const getMode = () => mode;
export const setMode = (m: Mode) => { mode = m; };
export function signOut() { mode = null; setToken(null); }
