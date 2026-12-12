import { router } from "expo-router";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View, useWindowDimensions } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { AppText, Display } from "../components/AppText";
import { Blob } from "../components/Blob";
import { Button } from "../components/Button";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { Reveal } from "../components/Reveal";
import { useReduceMotion } from "../components/useReduceMotion";
import { greetingKey } from "../logic/greeting";
import { parseTagged } from "../logic/tagline";
import { validateLogin } from "../logic/validation";
import { login } from "../session/authService";
import { setMode } from "../session/session";
import { ls } from "../theme/rtl";
import { colors } from "../theme/tokens";

/** Background pixel of the logo file (#17263B, a hair off brand navy): the header matches it so the logo never shows a box. */
const LOGO_NAVY = "#17263B";
const LOGO = require("../../assets/brand/athar-logo-white.png");
// The app does not know the role before sign-in, so the characters just take turns: nobody is guessed.
const FIGURES = [
  { src: require("../../assets/illustrations/full-student.webp"), ratio: 300 / 755 },
  { src: require("../../assets/illustrations/full-parent.webp"), ratio: 300 / 915 },
  { src: require("../../assets/illustrations/full-teacher.webp"), ratio: 310 / 925 },
  { src: require("../../assets/illustrations/full-staff.webp"), ratio: 365 / 865 },
];
/** The visual demo is separate from authentication: shown in development builds, or when EXPO_PUBLIC_ENABLE_DEMO=1. */
const SHOW_DEMO = __DEV__ || process.env.EXPO_PUBLIC_ENABLE_DEMO === "1";

export default function Login() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reduce = useReduceMotion();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<ReturnType<typeof validateLogin>>({});
  const [busy, setBusy] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [forgot, setForgot] = useState(false);
  const pwRef = useRef<ComponentRef<typeof TextInput>>(null);

  async function onSubmit() {
    const e = validateLogin(email, password);
    setErrors(e); setUnavailable(false); setInvalid(false); setForgot(false);
    if (e.email || e.password) return;
    setBusy(true);
    try {
      const r = await login(email.trim(), password);
      if (r.status === "ok") { setMode("backend"); router.replace("/parent"); }
      else if (r.status === "invalid") setInvalid(true);
      else setUnavailable(true);
    }
    finally { setBusy(false); }
  }

  // Character cycle: every ~6 s, crossfade. Disabled when the OS asks to reduce motion.
  const [i, setI] = useState(0);
  const fade = useSharedValue(1);
  useEffect(() => {
    if (reduce) { fade.value = 1; return; }
    const id = setInterval(() => {
      fade.value = withTiming(0, { duration: 350 });
      setTimeout(() => { setI((v) => (v + 1) % FIGURES.length); fade.value = withTiming(1, { duration: 350 }); }, 350);
    }, 6000);
    return () => clearInterval(id);
  }, [reduce, fade]);
  const fadeStyle = useAnimatedStyle(() => ({ opacity: fade.value }));

  // "Talking": the bubble pulses and the character nods in sync (two beats), then a pause. Static with reduce-motion.
  const talk = useSharedValue(0);
  useEffect(() => {
    if (reduce) { talk.value = 0; return; }
    talk.value = withRepeat(withSequence(withTiming(1, { duration: 180 }), withTiming(0, { duration: 160 }), withTiming(1, { duration: 180 }), withTiming(0, { duration: 160 }), withDelay(0, withTiming(0, { duration: 2300 }))), -1);
  }, [reduce, talk]);
  const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -7 * talk.value }, { rotate: `${-1 * talk.value}deg` }] }));
  const bubbleStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + 0.06 * talk.value }] }));

  const hour = new Date().getHours();
  const greeting = t(greetingKey(hour));
  const fig = FIGURES[i];
  const figH = 280;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.canvas }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Soft background shapes behind the form */}
        <View pointerEvents="none" style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, overflow: "hidden" }}>
          <Blob shape="b" fill={colors.marigoldTint} size={420} style={{ end: -140, top: 360 }} />
          <Blob shape="a" fill={colors.ceruleanTint} size={380} delay={1500} style={{ start: -160, bottom: -60 }} />
        </View>

        {/* Navy rounded header: new logo as-is on navy, greeting bubble and a character */}
        <View style={{ backgroundColor: LOGO_NAVY, borderBottomStartRadius: 60, borderBottomEndRadius: 60, paddingTop: insets.top + 8, alignItems: "center", overflow: "hidden" }}>
          <View style={ls({ position: "absolute", end: 16, top: insets.top + 8, zIndex: 5 })}><LanguageSwitch onDark /></View>
          <Image source={LOGO} accessibilityLabel="ATHAR أثر" accessibilityRole="image" style={{ width: 128, height: 128 }} resizeMode="contain" />
          <View style={{ width: "100%", height: figH + 60, alignItems: "center", justifyContent: "flex-end" }}>
            <Blob shape="a" fill={colors.cerulean} size={Math.min(width, 460) * 1.1} still={reduce} style={{ bottom: -110 }} />
            <View pointerEvents="none" style={ls({ position: "absolute", bottom: 40, end: "10%", width: 44, height: 44, borderRadius: 22, backgroundColor: colors.marigold })} />
            <Animated.View style={[bobStyle, fadeStyle, ls({ paddingEnd: 120 })]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Image source={fig.src} style={{ height: figH, width: figH * fig.ratio }} resizeMode="contain" />
            </Animated.View>
            <Animated.View accessibilityRole="text" accessibilityLiveRegion="polite" style={[fadeStyle, bubbleStyle, ls({ position: "absolute", end: 12, top: 6, maxWidth: 190, backgroundColor: colors.white, borderRadius: 26, borderTopEndRadius: 6, paddingHorizontal: 14, paddingVertical: 10 })]}>
              <AppText variant="h3" weight="bold">{greeting}</AppText>
              <AppText variant="caption" color={colors.muted}>{t("login.greetSub")}</AppText>
            </Animated.View>
          </View>
        </View>

        <View style={{ width: "100%", maxWidth: 480, alignSelf: "center", paddingHorizontal: 24, paddingTop: 28, paddingBottom: insets.bottom + 40 }}>
          <Reveal>
            <Display variant="display" style={{ fontSize: 40 }}>{t("login.title")}</Display>
            <AppText style={{ marginTop: 6, opacity: 0.9 }}>{t("login.subtitle")}</AppText>
            <Tagline text={t("login.tagline")} />
          </Reveal>

          <Reveal delay={100} style={{ marginTop: 20 }}>
            <Field label={t("login.email")} value={email} onChangeText={setEmail} error={errors.email && t(`login.${errors.email}`)}
              keyboardType="email-address" autoCapitalize="none" autoComplete="username" textContentType="emailAddress"
              returnKeyType="next" onSubmitEditing={() => pwRef.current?.focus()} />
            <View style={{ height: 14 }} />
            <Field inputRef={pwRef} label={t("login.password")} value={password} onChangeText={setPassword} error={errors.password && t(`login.${errors.password}`)}
              secureTextEntry={!show} autoCapitalize="none" autoComplete="current-password" textContentType="password"
              returnKeyType="go" onSubmitEditing={onSubmit} />
            <Pressable onPress={() => setShow((s) => !s)} accessibilityRole="button" accessibilityState={{ checked: show }}
              accessibilityLabel={show ? t("login.hide") : t("login.show")}
              style={{ minHeight: 44, justifyContent: "center", alignSelf: "flex-start" }}>
              <AppText variant="label" weight="semibold" color={colors.ceruleanInk}>{show ? t("login.hide") : t("login.show")}</AppText>
            </Pressable>

            {unavailable && <Notice text={t("login.unavailable")} />}
            {invalid && <Notice text={t("login.invalid")} />}

            <Button label={busy ? t("login.submitting") : t("login.submit")} onPress={onSubmit} disabled={busy} style={{ marginTop: 8 }} />
            <Pressable onPress={() => setForgot(true)} accessibilityRole="link" accessibilityLabel={t("login.forgot")}
              style={{ minHeight: 44, justifyContent: "center", alignItems: "center", marginTop: 6 }}>
              <AppText variant="label" weight="semibold" color={colors.ceruleanInk} style={{ textDecorationLine: "underline" }}>{t("login.forgot")}</AppText>
            </Pressable>
            {forgot && <Notice text={t("forgot.unavailable")} />}
          </Reveal>

          <Reveal delay={180} style={{ marginTop: 20 }}>
            <AppText variant="caption" color={colors.muted}>{t("login.noRegistration")}</AppText>
          </Reveal>

          {SHOW_DEMO && (
            <Reveal delay={240} style={{ marginTop: 28 }}>
              <View style={{ borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.marigold, backgroundColor: colors.marigoldTint, borderRadius: 24, padding: 16 }}>
                <AppText weight="semibold" color={colors.marigoldInk}>{t("login.demoTitle")}</AppText>
                <AppText variant="label" color={colors.marigoldInk} style={{ marginTop: 4, marginBottom: 12 }}>{t("login.demoText")}</AppText>
                <Button tone="marigold" label={t("login.demoLink")} onPress={() => { setMode("demo"); router.replace("/parent"); }} />
              </View>
            </Reveal>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Tagline({ text }: { text: string }) {
  const segs = parseTagged(text);
  const color = (tag?: string) => (tag === "k1" ? colors.marigoldInk : tag === "k2" ? colors.ceruleanInk : colors.navy);
  return (
    <AppText variant="label" color={colors.muted} style={{ marginTop: 10 }}>
      {segs.map((s, k) => <AppText key={k} variant="label" weight={s.tag ? "bold" : "regular"} color={s.tag ? color(s.tag) : colors.muted}>{s.text}</AppText>)}
    </AppText>
  );
}

function Notice({ text }: { text: string }) {
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={ls({ marginTop: 6, marginBottom: 12, backgroundColor: colors.marigoldTint, borderStartWidth: 4, borderStartColor: colors.marigold, borderRadius: 12, padding: 12 })}>
      <AppText variant="label" color={colors.marigoldInk}>{text}</AppText>
    </View>
  );
}

function Field({ label, error, inputRef, ...input }: { label: string; error?: string | false; inputRef?: React.Ref<ComponentRef<typeof TextInput>> } & React.ComponentProps<typeof TextInput>) {
  return (
    <View>
      <AppText variant="label" weight="semibold" style={{ marginBottom: 6 }}>{label}</AppText>
      <TextInput ref={inputRef} accessibilityLabel={label} placeholderTextColor={colors.muted}
        style={{ minHeight: 56, borderRadius: 18, borderWidth: 1.5, borderColor: error ? colors.raspberryInk : colors.line, backgroundColor: colors.white, paddingHorizontal: 16, fontSize: 16, color: colors.navy, textAlign: "auto" }}
        {...input} />
      {!!error && <AppText variant="caption" weight="semibold" color={colors.raspberryInk} style={{ marginTop: 4 }} accessibilityLiveRegion="polite">{error}</AppText>}
    </View>
  );
}
