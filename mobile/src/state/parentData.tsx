import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { Redirect } from "expo-router";
import { currentDisplayName, http, onUnauthorized } from "../api/httpClient";
import { parentDashboardFromBackend } from "../api/parentFromBackend";
import { AppText } from "../components/AppText";
import { Button } from "../components/Button";
import { buildDemoParentDashboard } from "../mock/demoParent";
import { getMode, signOut } from "../session/session";
import { colors } from "../theme/tokens";
import type { ParentDashboard } from "../types/parent";

const Ctx = createContext<ParentDashboard | null>(null);

/** Demo mode: synthetic data, no network. Backend mode: GET /me/student with the in-memory token. */
export function ParentDataProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const demo = useMemo(() => (getMode() === "demo" ? buildDemoParentDashboard() : null), []);
  const [data, setData] = useState<ParentDashboard | null>(demo);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [expired, setExpired] = useState(false);
  // 401 = token expired: clear the session and go back to the login screen.
  useEffect(() => onUnauthorized(() => { signOut(); setExpired(true); }), []);

  useEffect(() => {
    if (demo) return;
    let alive = true;
    http.getMyStudent()
      .then((s) => { if (alive) setData(parentDashboardFromBackend(currentDisplayName(), s)); })
      .catch(() => { if (alive) setError(true); });
    return () => { alive = false; };
  }, [demo, attempt]);

  if (expired) return <Redirect href="/" />;
  if (!data) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.canvas }}>
        <AppText color={error ? colors.raspberryInk : colors.muted} style={{ textAlign: "center", marginBottom: 12 }}>{error ? t("common.errorGeneric") : t("common.loading")}</AppText>
        {error && <Button label={t("common.retry")} onPress={() => { setError(false); setAttempt((n) => n + 1); }} />}
      </View>
    );
  }
  return <Ctx.Provider value={data}>{children}</Ctx.Provider>;
}
export function useParentData(): ParentDashboard {
  const v = useContext(Ctx);
  if (!v) throw new Error("useParentData must be used inside ParentDataProvider");
  return v;
}
