/** Pure, Hermes-safe date helpers (no dependency on Intl.RelativeTimeFormat, which Hermes may lack). */
const pad = (n: number) => String(n).padStart(2, "0");
const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Whole days from `now` to `iso` (calendar days, not 24h blocks). */
export const dayDiff = (iso: string, now: Date = new Date()) => Math.round((startOf(new Date(iso)) - startOf(now)) / 86_400_000);

/** 24-hour clock "14:00" in both languages, Latin digits. */
export const formatTime = (iso: string) => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

const FR_MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const AR_MONTHS = ["جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان", "جويلية", "أوت", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
/** "12 déc. 2026" / "12 ديسمبر 2026" with Latin digits (Tunisian month names). */
export function formatDate(iso: string, lang: "fr" | "ar"): string {
  const d = new Date(iso);
  return `${d.getDate()} ${(lang === "ar" ? AR_MONTHS : FR_MONTHS)[d.getMonth()]} ${d.getFullYear()}`;
}

/** today / tomorrow / yesterday for near dates, else the formatted date. `labels` come from i18n. */
export function relativeDay(iso: string, lang: "fr" | "ar", labels: { today: string; tomorrow: string; yesterday: string }, now: Date = new Date()): string {
  const n = dayDiff(iso, now);
  return n === 0 ? labels.today : n === 1 ? labels.tomorrow : n === -1 ? labels.yesterday : formatDate(iso, lang);
}
