import { useEffect } from "react";
import { View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { computeProgress } from "../logic/progress";
import { colors } from "../theme/tokens";
import { AppText } from "./AppText";
import { useReduceMotion } from "./useReduceMotion";

/** Progress from recorded actions only. With none: "Progression : Pas encore de données", never 0%. */
export function ProgressBar({ completed, total, delay = 0 }: { completed: number; total: number; delay?: number }) {
  const { t } = useTranslation();
  const reduce = useReduceMotion();
  const p = computeProgress(completed, total);
  const target = p.kind === "value" ? p.pct / 100 : 0;
  const w = useSharedValue(0);
  useEffect(() => {
    w.value = reduce ? target : withDelay(delay, withTiming(target, { duration: 1000, easing: Easing.out(Easing.cubic) }));
  }, [target, reduce, delay, w]);
  const fill = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));

  const label = t("common.progress");
  if (p.kind === "none") {
    return <AppText variant="caption" color={colors.muted} accessibilityLabel={`${label}: ${t("common.noData")}`}>{label} : {t("common.noData")}</AppText>;
  }
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: p.pct, text: `${p.pct}% (${p.completed} / ${p.total})` }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
        <AppText variant="caption" color={colors.muted}>{label}</AppText>
        <AppText variant="caption" weight="semibold">{p.pct}%</AppText>
      </View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.line, overflow: "hidden", flexDirection: "row" }}>
        <Animated.View style={[{ height: 8, borderRadius: 4, backgroundColor: colors.cerulean }, fill]} />
      </View>
    </View>
  );
}
