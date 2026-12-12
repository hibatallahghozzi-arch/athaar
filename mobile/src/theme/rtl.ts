import { Platform, type ViewStyle } from "react-native";
import i18n from "../i18n";

/**
 * Logical (start/end) style props are flipped by React Native itself on native once I18nManager is RTL,
 * but react-native-web does NOT flip them from the document `dir` attribute. `ls()` rewrites them to
 * physical left/right on web only, based on the current language. On native it is a no-op.
 */
const SIDE = /^(border|padding|margin)(Start|End)(Width|Color)?$/;
const CORNER = /^border(Top|Bottom)(Start|End)Radius$/;

export function ls(style: ViewStyle): ViewStyle {
  if (Platform.OS !== "web") return style;
  const rtl = i18n.language === "ar";
  const phys = (side: string) => ((side === "Start") === !rtl ? "Left" : "Right");
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(style)) {
    let key = k;
    if (k === "start" || k === "end") key = (k === "start") === !rtl ? "left" : "right";
    else if (SIDE.test(k)) { const m = k.match(SIDE)!; key = `${m[1]}${phys(m[2])}${m[3] ?? ""}`; }
    else if (CORNER.test(k)) { const m = k.match(CORNER)!; key = `border${m[1]}${phys(m[2])}Radius`; }
    out[key] = v;
  }
  return out as ViewStyle;
}
