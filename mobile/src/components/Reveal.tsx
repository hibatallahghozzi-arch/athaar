import { createContext, type ComponentRef, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import { View, useWindowDimensions, type StyleProp, type ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedReaction, useAnimatedStyle, useSharedValue, withDelay, withTiming, type SharedValue } from "react-native-reanimated";
import { useReduceMotion } from "./useReduceMotion";

/** Vertical scroll offset of the enclosing ScrollView. Without a provider, Reveal plays on mount. */
export interface ScrollInfo { scrollY: SharedValue<number>; /** bumped whenever content size changes, so Reveals re-measure */ version: number }
export const ScrollYContext = createContext<ScrollInfo | null>(null);

/**
 * Entrance reveal (fade + rise). Inside a ScrollYContext it waits until it scrolls into view;
 * otherwise it plays on mount. With reduce-motion on, content is simply shown.
 */
export function Reveal({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const reduce = useReduceMotion();
  const info = useContext(ScrollYContext);
  const scrollY = info?.scrollY ?? null;
  const version = info?.version ?? 0;
  const { height: viewport } = useWindowDimensions();
  const progress = useSharedValue(0);
  const top = useSharedValue(-1); // content-space y of the element, -1 until measured
  const ref = useRef<ComponentRef<typeof View>>(null);

  const play = useCallback(() => {
    progress.set(withDelay(delay, withTiming(1, { duration: 650, easing: Easing.out(Easing.cubic) })));
  }, [delay, progress]);

  useEffect(() => { if (reduce) progress.set(1); else if (!scrollY) play(); }, [reduce, scrollY, play, progress]);

  const measure = useCallback(() => {
    if (!scrollY) return;
    ref.current?.measureInWindow((_x: number, y: number) => { top.value = y + scrollY.value; });
  }, [scrollY, top]);

  useEffect(() => { const id = requestAnimationFrame(measure); return () => cancelAnimationFrame(id); }, [version, measure]);

  useAnimatedReaction(
    () => (scrollY && top.value >= 0 ? scrollY.value + viewport - 60 > top.value : false),
    (visible, was) => { if (visible && !was && progress.get() === 0) progress.set(withDelay(delay, withTiming(1, { duration: 650, easing: Easing.out(Easing.cubic) }))); },
    [viewport, delay],
  );

  const anim = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ translateY: (1 - progress.value) * 28 }] }));
  return (
    <Animated.View style={[style, anim]}>
      <View ref={ref} collapsable={false} onLayout={measure}>{children}</View>
    </Animated.View>
  );
}
