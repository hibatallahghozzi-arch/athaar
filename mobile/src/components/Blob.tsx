import { useEffect } from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { ls } from "../theme/rtl";
import { useReduceMotion } from "./useReduceMotion";

// Same three organic shapes as the web (frontend/src/ui/Blobs.tsx).
const P = {
  a: "M43 -62c15 8 25 25 31 44s6 41-6 55-34 20-54 20-37-8-48-23-13-37-3-55 33-30 52-34 14-14 28-7z",
  b: "M47 -66c13 10 20 28 22 45s-1 33-12 46-28 22-46 24-37-6-49-21-16-38-9-56 24-32 44-38 34-10 50 0z",
  c: "M40 -57c14 9 27 23 31 40s-1 36-13 49-31 21-50 20-37-11-47-28-11-38-1-53 32-25 51-29 15-8 29 1z",
};

interface BlobProps {
  shape?: keyof typeof P;
  fill: string;
  size: number;
  style?: StyleProp<ViewStyle>;
  /** Phase offset (ms) so several blobs do not breathe in sync. */
  delay?: number;
  /** Disable the float (still decorative). */
  still?: boolean;
}

/**
 * Soft decorative shape. "Morphing" is approximated by slowly changing non-uniform scale, rotation and
 * a small vertical float (true path morphing is not needed for a calm background). Static when reduce-motion is on.
 */
export function Blob({ shape = "a", fill, size, style, delay = 0, still }: BlobProps) {
  const reduce = useReduceMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce || still) { t.value = 0; return; }
    t.value = withDelay(delay, withRepeat(withTiming(1, { duration: 7000, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [reduce, still, delay, t]);
  const anim = useAnimatedStyle(() => ({
    transform: [
      { translateY: -10 + t.value * 20 },
      { rotate: `${-6 + t.value * 12}deg` },
      { scaleX: 0.96 + t.value * 0.08 },
      { scaleY: 1.04 - t.value * 0.08 },
    ],
  }));
  return (
    <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[{ position: "absolute", width: size, height: size }, ls((style ?? {}) as ViewStyle), anim]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <Path fill={fill} d={P[shape]} transform="translate(100 100)" />
      </Svg>
    </Animated.View>
  );
}
