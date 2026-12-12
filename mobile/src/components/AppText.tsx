import { Platform, Text, type TextProps, type TextStyle } from "react-native";
import { useTranslation } from "react-i18next";
import { colors, fontFamilies, type FontWeightName, type TypeName, type } from "../theme/tokens";

export interface AppTextProps extends TextProps {
  variant?: TypeName;
  weight?: FontWeightName;
  color?: string;
}

/** All text goes through here: picks Plus Jakarta Sans (FR) or Readex Pro (AR) and Arabic-friendly line-height. */
export function AppText({ variant = "body", weight = "regular", color = colors.navy, style, ...rest }: AppTextProps) {
  const { i18n } = useTranslation();
  const ar = i18n.language === "ar";
  const t = type[variant];
  const base: TextStyle = {
    fontFamily: (ar ? fontFamilies.arabic : fontFamilies.latin)[weight],
    fontSize: t.size,
    lineHeight: ar ? t.arLine : t.line,
    color,
    writingDirection: ar ? "rtl" : "ltr",
    // react-native-web detects direction per string (dir=auto): pin alignment to the UI language so a Latin/Arabic name does not jump sides.
    ...(Platform.OS === "web" ? { textAlign: ar ? "right" : "left" } : null),
  };
  return <Text {...rest} style={[base, style]} />;
}

/** Display headings: extra-bold in Latin, semibold in Arabic (same rule as the web `.disp`). */
export function Display(props: AppTextProps) {
  const { i18n } = useTranslation();
  return <AppText variant="h1" weight={i18n.language === "ar" ? "semibold" : "bold"} accessibilityRole="header" {...props} />;
}
