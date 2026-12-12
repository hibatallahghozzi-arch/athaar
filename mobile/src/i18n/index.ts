import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { isolate } from "../logic/bidi";
import { ar } from "./ar";
import { fr } from "./fr";

export type Lang = "fr" | "ar";
export const DIRECTION: Record<Lang, "ltr" | "rtl"> = { fr: "ltr", ar: "rtl" };
export const isLang = (v: unknown): v is Lang => v === "fr" || v === "ar";

/** Creates (once) and returns the i18n instance. French is the default and the fallback, like the web. */
export function setupI18n(lng: Lang = "fr") {
  if (!i18n.isInitialized) {
    void i18n.use(initReactI18next).init({
      resources: { fr: { translation: fr }, ar: { translation: ar } },
      lng,
      fallbackLng: "fr",
      interpolation: { escapeValue: false },
      initAsync: false,
    });
    // {{name, bidi}} wraps inserted names in FSI..PDI, same behaviour as the web formatter.
    i18n.services.formatter?.add("bidi", (value: unknown) => isolate(value));
  }
  return i18n;
}

export default i18n;
