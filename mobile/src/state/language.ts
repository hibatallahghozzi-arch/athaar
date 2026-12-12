import AsyncStorage from "@react-native-async-storage/async-storage";
import { DevSettings, I18nManager, Platform } from "react-native";
import i18n, { DIRECTION, isLang, type Lang } from "../i18n";

const KEY = "athar.lang";

export async function loadStoredLanguage(): Promise<Lang> {
  try {
    const v = await AsyncStorage.getItem(KEY);
    if (isLang(v)) return v;
  } catch { /* storage unavailable: default to French */ }
  return "fr";
}

/** On web, text direction lives on the document; there is no native reload. */
function applyWebDirection(lang: Lang) {
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  document.documentElement.lang = lang;
  document.documentElement.dir = DIRECTION[lang];
}

/**
 * Native RTL is a process-level setting: I18nManager.forceRTL() only takes effect after the JS bundle
 * AND native layout are reloaded. Returns "reloading" when a reload was triggered, "restart-needed"
 * when the user must reopen the app by hand, and "applied" when nothing more is needed (same direction, or web).
 */
export type SwitchResult = "applied" | "reloading" | "restart-needed";

export async function ensureDirection(lang: Lang): Promise<SwitchResult> {
  applyWebDirection(lang);
  if (Platform.OS === "web") return "applied";
  const wantRTL = DIRECTION[lang] === "rtl";
  if (I18nManager.isRTL === wantRTL) return "applied";
  I18nManager.allowRTL(wantRTL);
  I18nManager.forceRTL(wantRTL);
  return reload();
}

async function reload(): Promise<SwitchResult> {
  try {
    const Updates = await import("expo-updates");
    await Updates.reloadAsync(); // works in release builds and Expo Go; throws when unsupported
    return "reloading";
  } catch { /* fall through */ }
  try {
    if (__DEV__) { DevSettings.reload(); return "reloading"; }
  } catch { /* fall through */ }
  return "restart-needed";
}

/** Persists the choice, switches the UI language, then makes sure the layout direction matches. */
export async function switchLanguage(lang: Lang): Promise<SwitchResult> {
  try { await AsyncStorage.setItem(KEY, lang); } catch { /* ignore */ }
  await i18n.changeLanguage(lang);
  return ensureDirection(lang);
}
