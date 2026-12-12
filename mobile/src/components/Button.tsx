import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { colors } from "../theme/tokens";
import { AppText } from "./AppText";

type Tone = "cerulean" | "leaf" | "marigold";
const TONE: Record<Tone, { bg: string; edge: string }> = {
  cerulean: { bg: colors.cerulean, edge: colors.ceruleanInk },
  leaf: { bg: colors.leaf, edge: colors.leafInk },
  marigold: { bg: colors.marigold, edge: colors.marigoldInk },
};

/** Big pill button with a solid "lip" like the web v2 CTA. Navy label on the bright fill (>= 4.5:1). */
export function Button({ label, onPress, tone = "cerulean", disabled, style, accessibilityLabel }:
  { label: string; onPress: () => void; tone?: Tone; disabled?: boolean; style?: StyleProp<ViewStyle>; accessibilityLabel?: string }) {
  const c = TONE[tone];
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [{ minHeight: 56, opacity: disabled ? 0.6 : 1, transform: [{ translateY: pressed ? 3 : 0 }] }, style]}>
      {({ pressed }) => (
        <View style={{ minHeight: 56, borderRadius: 28, backgroundColor: c.bg, alignItems: "center", justifyContent: "center", paddingHorizontal: 28, borderBottomWidth: pressed ? 1 : 4, borderBottomColor: c.edge }}>
          <AppText weight="bold" color={colors.navy} style={{ textAlign: "center" }}>{label}</AppText>
        </View>
      )}
    </Pressable>
  );
}
