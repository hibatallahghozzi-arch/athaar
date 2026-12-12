import { View } from "react-native";
import { useTranslation } from "react-i18next";
import type { SituationStatus } from "../types/parent";
import { colors } from "../theme/tokens";
import { AppText } from "./AppText";

// Meaning is carried by the wording (and the dot shape), never by colour alone.
const MAP: Record<SituationStatus, { bg: string; fg: string; dot: string; dashed?: boolean }> = {
  stable: { bg: colors.leafTint, fg: colors.leafInk, dot: colors.leaf },
  attention: { bg: colors.marigoldTint, fg: colors.marigoldInk, dot: colors.marigold },
  in_support: { bg: colors.ceruleanTint, fg: colors.ceruleanInk, dot: colors.cerulean },
  waiting_parent: { bg: colors.marigoldTint, fg: colors.marigoldInk, dot: colors.marigold, dashed: true },
};

export function StatusBadge({ status }: { status: SituationStatus }) {
  const { t } = useTranslation();
  const m = MAP[status];
  return (
    <View style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: m.bg, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderColor: m.dot, borderStyle: m.dashed ? "dashed" : "solid" }}>
      <View style={{ width: 8, height: 8, borderRadius: status === "attention" ? 2 : 4, backgroundColor: m.dot }} />
      <AppText variant="caption" weight="semibold" color={m.fg}>{t(`status.${status}`)}</AppText>
    </View>
  );
}
