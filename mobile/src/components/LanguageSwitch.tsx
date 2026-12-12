import { useState } from "react";
import { Alert, Platform, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { switchLanguage } from "../state/language";
import { colors } from "../theme/tokens";
import { AppText } from "./AppText";

/** One-tap FR <-> AR switch. Native RTL needs a reload: handled in state/language.ts, with a message as fallback. */
export function LanguageSwitch({ onDark }: { onDark?: boolean }) {
  const { t, i18n } = useTranslation();
  const [busy, setBusy] = useState(false);
  const target = i18n.language === "ar" ? "fr" : "ar";
  async function onPress() {
    setBusy(true);
    try {
      const r = await switchLanguage(target);
      if (r === "restart-needed") {
        const msg = t("common.restartRequired");
        if (Platform.OS === "web") globalThis.alert?.(msg); else Alert.alert(msg);
      }
    } finally { setBusy(false); }
  }
  return (
    <Pressable onPress={onPress} disabled={busy} accessibilityRole="button" accessibilityLabel={`${target === "ar" ? "العربية" : "Français"}, ${t("common.switchTo")}`}
      hitSlop={4}
      style={{ minHeight: 44, minWidth: 44, borderRadius: 22, paddingHorizontal: 16, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: onDark ? "rgba(255,255,255,.6)" : colors.navy }}>
      <AppText variant="label" weight="semibold" color={onDark ? colors.white : colors.navy}>{target === "ar" ? "العربية" : "Français"}</AppText>
    </Pressable>
  );
}
