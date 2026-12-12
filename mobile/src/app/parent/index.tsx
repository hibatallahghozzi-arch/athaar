import { router } from "expo-router";
import { useRef, useState } from "react";
import { Image, Pressable, Text, View, useWindowDimensions } from "react-native";
import Animated, { useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { useTranslation } from "react-i18next";
import { AppText, Display } from "../../components/AppText";
import { Avatar } from "../../components/Avatar";
import { CATEGORY_AVATAR } from "../../theme/avatars";
import { Blob } from "../../components/Blob";
import { Button } from "../../components/Button";
import { CountUp } from "../../components/CountUp";
import { LanguageSwitch } from "../../components/LanguageSwitch";
import { ProgressBar } from "../../components/ProgressBar";
import { Reveal, ScrollYContext } from "../../components/Reveal";
import { StatusBadge } from "../../components/StatusBadge";
import { isolate } from "../../logic/bidi";
import { dayDiff, formatDate, formatTime, relativeDay } from "../../logic/dates";
import { signOut } from "../../session/session";
import { useParentData } from "../../state/parentData";
import { ls } from "../../theme/rtl";
import { colors } from "../../theme/tokens";
import type { Lang } from "../../i18n";

const GROUP = require("../../../assets/illustrations/group.webp");
const PIC_BG = [colors.ceruleanTint, colors.marigoldTint, colors.leafTint];
const DOT = [colors.raspberry, colors.leaf, colors.cerulean];
const PAD = 20;

export default function ParentDashboard() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as Lang;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const data = useParentData();
  const scrollRef = useRef<Animated.ScrollView>(null);
  const scrollY = useSharedValue(0);
  const [version, setVersion] = useState(0);
  const [childrenY, setChildrenY] = useState(0);
  const [apptY, setApptY] = useState(0);
  const onScroll = useAnimatedScrollHandler((e) => { scrollY.value = e.contentOffset.y; });

  const labels = { today: t("common.today"), tomorrow: t("common.tomorrow"), yesterday: t("common.yesterday") };
  const now = new Date();
  const next = [...data.appointments].filter((a) => new Date(a.at) >= now).sort((a, b) => a.at.localeCompare(b.at))[0];
  const unread = data.notifications.filter((n) => n.unread).length;
  const groupW = Math.min(width - PAD * 2, 520);
  const mark = { backgroundColor: "rgba(241,170,40,.35)" } as const; // marigold highlight behind section titles

  return (
    <ScrollYContext.Provider value={{ scrollY, version }}>
      <Animated.ScrollView ref={scrollRef} onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false}
        onContentSizeChange={() => setVersion((v) => v + 1)} style={{ flex: 1, backgroundColor: colors.canvas }} contentContainerStyle={{ paddingBottom: 32 }}>

        {/* Hero: big type on soft shapes, the team illustration standing on the page */}
        <View style={{ paddingTop: insets.top + 8, overflow: "hidden" }}>
          <Blob shape="a" fill={colors.ceruleanTint} size={560} style={{ start: -190, top: -90 }} />
          <Blob shape="b" fill={colors.marigoldTint} size={520} delay={1200} style={{ end: -200, top: 80 }} />
          <Blob shape="c" fill={colors.raspberryTint} size={440} delay={2400} style={{ start: 20, bottom: -170 }} />

          <View style={{ paddingHorizontal: PAD, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <LanguageSwitch />
            <Pressable onPress={() => { signOut(); router.replace("/"); }} accessibilityRole="button" accessibilityLabel={t("common.logout")} style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 8 }}>
              <AppText variant="label" weight="semibold" color={colors.ceruleanInk} style={{ textDecorationLine: "underline" }}>{t("common.logout")}</AppText>
            </Pressable>
          </View>

          {/* Demo-data notice: always visible while data is synthetic */}
          {data.isDemo && <View accessibilityRole="alert" style={ls({ marginHorizontal: PAD, marginTop: 10, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.marigoldTint, borderRadius: 14, borderStartWidth: 4, borderStartColor: colors.marigold, paddingVertical: 8, paddingHorizontal: 12 })}>
            <AppText variant="caption" weight="semibold" color={colors.marigoldInk} style={{ flex: 1 }}>{t("parent.demoNotice")}</AppText>
          </View>}

          <View style={{ paddingHorizontal: PAD, marginTop: 22 }}>
            <Reveal><AppText variant="label" weight="bold" color={colors.ceruleanInk} style={{ letterSpacing: lang === "ar" ? 0 : 1.6, textTransform: lang === "ar" ? "none" : "uppercase" }}>{t("parent.roleLabel")}</AppText></Reveal>
            <Reveal delay={80}><Display variant="display" style={{ marginTop: 8, fontSize: 38, lineHeight: lang === "ar" ? 54 : 44 }}>{t("parent.greetingPrefix")} <Text style={{ color: colors.ceruleanInk }}>{isolate(data.guardianName)}</Text></Display></Reveal>
            <Reveal delay={160}><AppText variant="h3" style={{ marginTop: 12, opacity: 0.88 }}>{t("parent.welcomeText")}</AppText></Reveal>
            <Reveal delay={240} style={{ marginTop: 20, alignItems: "flex-start" }}>
              <Button tone="leaf" label={t("parent.seeChildren")} onPress={() => (scrollRef.current as unknown as { scrollTo: (o: object) => void })?.scrollTo({ y: childrenY - 12, animated: true })} />
              {next && (
                <Pressable onPress={() => (scrollRef.current as unknown as { scrollTo: (o: object) => void })?.scrollTo({ y: apptY - 12, animated: true })} accessibilityRole="link" accessibilityLabel={t("parent.upcoming")} style={{ minHeight: 44, justifyContent: "center", marginTop: 6 }}>
                  <AppText weight="bold" style={{ textDecorationLine: "underline", textDecorationColor: colors.marigold }}>{t("parent.upcoming")}</AppText>
                </Pressable>
              )}
            </Reveal>
          </View>
          <Image source={GROUP} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" resizeMode="contain"
            style={{ width: groupW, height: groupW * (925 / 1430), alignSelf: "center", marginTop: 12 }} />
        </View>

        {/* Key numbers: big figures on the page, separated by a coloured rule (no tiles) */}
        <View accessibilityLabel={t("parent.summary")} style={{ flexDirection: "row", paddingHorizontal: PAD, marginTop: 20 }}>
          {[
            { n: data.children.length, label: t("parent.myChildren"), ink: colors.ceruleanInk, rule: colors.cerulean },
            { n: data.pendingActions.length, label: t("parent.pendingActions"), ink: colors.marigoldInk, rule: colors.marigold },
            { n: unread, label: t("common.unread"), ink: colors.leafInk, rule: colors.leaf },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 90} style={ls({ flex: 1, ...(i ? { borderStartWidth: 4, borderStartColor: s.rule, paddingStart: 12 } : {}) })}>
              <View accessible accessibilityLabel={`${s.label}: ${s.n}`}>
                <CountUp to={s.n} delay={300 + i * 120} variant="number" weight="bold" color={s.ink} importantForAccessibility="no" />
                <AppText variant="caption" weight="semibold">{s.label}</AppText>
              </View>
            </Reveal>
          ))}
        </View>

        {/* Children: one flowing row each, illustration beside the text */}
        <View onLayout={(e) => setChildrenY(e.nativeEvent.layout.y)} style={{ paddingHorizontal: PAD, marginTop: 44 }}>
          <Reveal><Display variant="h1"><AppText variant="h1" weight={lang === "ar" ? "semibold" : "bold"} style={mark}>{t("parent.myChildren")}</AppText></Display></Reveal>
          {data.children.length === 0 ? <AppText color={colors.muted} style={{ marginTop: 12 }}>{t("parent.noChildren")}</AppText> : data.children.map((c, i) => (
            <Reveal key={c.id}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 22, borderBottomWidth: 1, borderBottomColor: colors.line }}>
                <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 96, height: 96 }}>
                  <Blob shape={i % 2 ? "b" : "c"} fill={PIC_BG[i % 3]} size={110} delay={i * 700} style={{ top: -7, start: -7 }} />
                  <Avatar avatar={c.avatar ?? "pupil_boy"} size={96} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText variant="h3" weight="bold">{isolate(c.name)}</AppText>
                  <AppText variant="label" color={colors.muted}>{`${isolate(c.grade)} · ${isolate(c.school)}`}</AppText>
                  <View style={{ marginTop: 6 }}><StatusBadge status={c.status} /></View>
                  <View style={{ marginTop: 10 }}><ProgressBar completed={c.actionsCompleted} total={c.actionsTotal} delay={400 + i * 150} /></View>
                  <AppText variant="caption" color={colors.muted} style={{ marginTop: 6 }}>{t("common.lastUpdate")} : {formatDate(c.updatedAt, lang)}</AppText>
                  <AppText variant="caption" weight="semibold" color={c.roadmap === "approved" ? colors.leafInk : colors.muted}>
                    {c.roadmap === "approved" ? t("parent.roadmapApproved") : t("parent.roadmapNone")}</AppText>
                </View>
              </View>
            </Reveal>
          ))}
        </View>

        {/* Next appointment: dark curved band with a dotted route and a character */}
        <View onLayout={(e) => setApptY(e.nativeEvent.layout.y)} style={ls({ marginTop: 44, backgroundColor: colors.navy, borderTopStartRadius: next ? 90 : 48, borderBottomEndRadius: next ? 90 : 48, paddingHorizontal: 24, paddingTop: next ? 36 : 28, paddingBottom: next ? 40 : 28, overflow: "hidden" })}>
          {next && <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={ls({ position: "absolute", start: 16, top: 10, transform: [{ scaleX: lang === "ar" ? -1 : 1 }] })}>
            <Svg width={190} height={72} viewBox="0 0 320 120" fill="none">
              <Path d="M6 108C60 108 70 40 130 40s40 56 100 56 52-72 84-84" stroke="rgba(255,255,255,.6)" strokeWidth={3} strokeDasharray="3 9" strokeLinecap="round" />
              <Circle cx={312} cy={14} r={9} fill={colors.marigold} />
              <Circle cx={312} cy={14} r={3.5} fill={colors.navy} />
            </Svg>
          </View>}
          <Reveal>
            <AppText variant="label" weight="bold" color={colors.skyOnNavy} accessibilityRole="header" style={{ marginTop: next ? 56 : 0, letterSpacing: lang === "ar" ? 0 : 1.4, textTransform: lang === "ar" ? "none" : "uppercase" }}>{t("parent.upcoming")}</AppText>
            {!next ? <AppText color="rgba(255,255,255,.88)" style={{ marginTop: 8 }}>{t("parent.noAppointments")}</AppText> : (
              <View style={ls({ paddingEnd: 124 })}>
                <AppText variant="h1" weight={lang === "ar" ? "semibold" : "bold"} color={colors.white} style={{ marginTop: 6 }}>{isolate(formatDate(next.at, lang))}</AppText>
                <AppText variant="h1" weight={lang === "ar" ? "semibold" : "bold"} color={colors.marigold}>{isolate(formatTime(next.at))}</AppText>
                <AppText color={colors.white} style={{ marginTop: 10 }}>{`${isolate(next.childName)} — ${isolate(next.professionalName)} · ${t(`staff.${next.professionalCategory}`)}`}</AppText>
                <AppText color={colors.white}>{`${isolate(next.location)} · ${next.status === "confirmed" ? t("parent.confirmed") : t("parent.requested")}`}</AppText>
              </View>
            )}
          </Reveal>
          {next && (
            <View style={ls({ position: "absolute", end: 20, bottom: 36 })}>
              <Avatar avatar={next.professionalAvatar ?? CATEGORY_AVATAR[next.professionalCategory]} size={104} ring={colors.marigold} />
            </View>
          )}
        </View>

        {/* Pending actions and notifications: plain lists */}
        <View style={{ paddingHorizontal: PAD, marginTop: 44 }}>
          <Reveal>
            <Display variant="h2"><AppText variant="h2" weight={lang === "ar" ? "semibold" : "bold"} style={mark}>{t("parent.pendingActions")}</AppText></Display>
            {data.pendingActions.length === 0 ? <AppText color={colors.muted} style={{ marginTop: 10 }}>{t("parent.noPending")}</AppText> : data.pendingActions.map((p, i) => {
              const urgent = dayDiff(p.due) <= 0;
              return (
                <View key={p.id} style={{ minHeight: 52, flexDirection: "row", alignItems: "flex-start", gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line }}>
                  <View style={{ width: 12, height: 12, borderRadius: 6, marginTop: 7, backgroundColor: i % 2 ? colors.marigold : colors.cerulean }} />
                  <AppText style={{ flex: 1 }}>{t(`pendingKind.${p.kind}`, { child: p.childName })}</AppText>
                  <AppText variant="caption" weight="bold" color={urgent ? colors.marigoldInk : colors.muted}>{relativeDay(p.due, lang, labels)}</AppText>
                </View>
              );
            })}
          </Reveal>

          <Reveal style={{ marginTop: 36 }}>
            <Display variant="h2">{t("common.notifications")}</Display>
            {data.notifications.length === 0 ? <AppText color={colors.muted} style={{ marginTop: 10 }}>{t("common.noNotifications")}</AppText> : data.notifications.map((n, i) => (
              <View key={n.id} accessible accessibilityLabel={`${n.unread ? t("common.unread") + " · " : ""}${t(`notifKind.${n.kind}`, { child: n.childName })}, ${relativeDay(n.at, lang, labels)}`}
                style={{ minHeight: 52, flexDirection: "row", gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line }}>
                <View style={{ width: 12, height: 12, borderRadius: 6, marginTop: 7, backgroundColor: n.unread ? DOT[i % 3] : colors.line }} />
                <View style={{ flex: 1 }}>
                  <AppText>{t(`notifKind.${n.kind}`, { child: n.childName })}</AppText>
                  <AppText variant="caption" color={colors.muted}>{relativeDay(n.at, lang, labels)}</AppText>
                </View>
              </View>
            ))}
          </Reveal>

          <Reveal style={{ marginTop: 36 }}>
            <Display variant="h3">{t("parent.recent")}</Display>
            {data.activity.length === 0 ? <AppText color={colors.muted} style={{ marginTop: 10 }}>{t("parent.noActivity")}</AppText> : data.activity.map((a) => (
              <View key={a.id} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line }}>
                <AppText>{t(`activityKind.${a.kind}`, { child: a.childName })}</AppText>
                <AppText variant="caption" color={colors.muted}>{relativeDay(a.at, lang, labels)}</AppText>
              </View>
            ))}
          </Reveal>

          {data.isDemo && <AppText variant="caption" color={colors.muted} style={{ marginTop: 28 }}>{t("parent.demoNotice")}</AppText>}
        </View>
      </Animated.ScrollView>
    </ScrollYContext.Provider>
  );
}
