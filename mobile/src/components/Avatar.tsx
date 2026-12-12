import { Image, View } from "react-native";
import { AVATARS, type AvatarKey } from "../theme/avatars";

/** Round role avatar. Decorative: the person's name and role are always rendered as text next to it. */
export function Avatar({ avatar, size = 96, ring }: { avatar: AvatarKey; size?: number; ring?: string }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden", borderWidth: ring ? 3 : 0, borderColor: ring }}>
      <Image source={AVATARS[avatar]} style={{ width: "100%", height: "100%" }} />
    </View>
  );
}
