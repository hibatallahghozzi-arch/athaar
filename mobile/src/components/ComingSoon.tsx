import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Button } from "./Button";
import { colors } from "../theme/tokens";
import { AppText, Display } from "./AppText";
import { Blob } from "./Blob";

/** Placeholder for tabs outside this session's scope (Dashboard + Login only). */
export function ComingSoon({ navKey }: { navKey: "children" | "appointments" | "notifications" }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, paddingTop: insets.top + 32, paddingHorizontal: 24, overflow: "hidden" }}>
      <Blob shape="c" fill={colors.ceruleanTint} size={360} style={{ end: -120, top: 40 }} />
      <Display>{t(`nav.${navKey}`)}</Display>
      <AppText style={{ marginTop: 12 }} color={colors.muted}>{t("parent.comingSoon")}</AppText>
      <View style={{ marginTop: 20, alignItems: "flex-start" }}><Button label={t("nav.home")} onPress={() => router.navigate("/parent")} /></View>
    </View>
  );
}
