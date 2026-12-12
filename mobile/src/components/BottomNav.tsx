import type { BottomTabBarProps } from "expo-router/build/layouts/Tabs";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useParentData } from "../state/parentData";
import { colors } from "../theme/tokens";
import { AppText } from "./AppText";

const KEYS: Record<string, "home" | "children" | "appointments" | "notifications"> = {
  index: "home", children: "children", appointments: "appointments", notifications: "notifications",
};

/** Four-item bottom navigation. No icons: a bar marker + label, so meaning never depends on a glyph. */
export function BottomNav({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const unread = useParentData().notifications.filter((n) => n.unread).length;
  return (
    <View accessibilityRole="tablist" accessibilityLabel={t("common.mainNav")}
      style={{ flexDirection: "row", backgroundColor: colors.white, borderTopStartRadius: 28, borderTopEndRadius: 28, borderTopWidth: 1, borderColor: colors.line, paddingBottom: insets.bottom, paddingTop: 6 }}>
      {state.routes.map((route, idx) => {
        const key = KEYS[route.name];
        if (!key) return null;
        const active = state.index === idx;
        const label = t(`nav.${key}`);
        const badge = key === "notifications" && unread > 0 ? unread : 0;
        return (
          <Pressable key={route.key} accessibilityRole="tab" accessibilityState={{ selected: active }}
            accessibilityLabel={badge ? `${label}, ${badge} ${t("common.unread")}` : label}
            onPress={() => { const e = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true }); if (!active && !e.defaultPrevented) navigateToTab(route.key); }}
            style={{ flex: 1, minHeight: 56, alignItems: "center", justifyContent: "center", gap: 4 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <View style={{ width: active ? 28 : 8, height: 5, borderRadius: 3, backgroundColor: active ? colors.cerulean : colors.line }} />
              {badge > 0 && (
                <View style={{ minWidth: 20, height: 20, borderRadius: 10, backgroundColor: colors.raspberryInk, alignItems: "center", justifyContent: "center", paddingHorizontal: 5 }}>
                  <AppText variant="caption" weight="bold" color={colors.white} style={{ fontSize: 12, lineHeight: 16 }}>{badge}</AppText>
                </View>
              )}
            </View>
            <AppText variant="caption" weight={active ? "bold" : "semibold"} color={active ? colors.ceruleanInk : colors.muted} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={{ paddingHorizontal: 2 }}>{label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
