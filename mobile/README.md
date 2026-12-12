# ATHAR mobile (أثر)

React Native (Expo, TypeScript) companion app for the ATHAR educational-inclusion platform.
**Scope of this first iteration:** Login screen + Parent Dashboard, in the same "v2 fluid" style as the web app
(no cards/tiles, big type on soft animated blobs, illustrations, logo on navy, scroll-reveal).

> Everything shown after "Open the parent space (demo)" is **synthetic demo data**. There is no real
> authentication and **no network call anywhere in this app**: sign-in answers "unavailable", exactly like the web.

## Run it (Windows PowerShell)

Prerequisites: Node 20+ and npm. For a phone: the **Expo Go** app (same Wi-Fi as the PC). For Android Studio/Xcode emulators see Expo docs.

```powershell
cd C:\Users\user\ATHAR\mobile
npm install
npx expo start
```

Then press `a` (Android emulator), `i` (iOS simulator, macOS only), `w` (browser), or scan the QR code with Expo Go.
If port 8081 is taken, Expo asks for another one.

Other commands:

```powershell
npm run typecheck     # tsc --noEmit
npm test              # jest-expo (logic, i18n, bidi, contrast tokens)
npx expo start --web  # browser approximation (see "Verification status")
```

The demo button on the login screen is visible in development builds, or when `EXPO_PUBLIC_ENABLE_DEMO=1` is set
(`$env:EXPO_PUBLIC_ENABLE_DEMO='1'; npx expo start`).

## Architecture and choices

| Choice | Why |
|---|---|
| **Expo Router** (file-based, `src/app`) | Expo's default and the template's recommendation. Login is `app/index.tsx`; the parent area is a tab group `app/parent/*` with a custom bottom bar. Routes become URLs on web too, which made screenshot testing possible. React Navigation would work but needs manual wiring for the same result. |
| No monorepo, no shared code | Decision of the team: tokens, i18n and demo data are **copied** from `frontend/`, not imported. |
| `react-native-reanimated` + `react-native-svg` | Blobs, reveal, progress bars. All animations stop when the OS "reduce motion" setting is on (`useReduceMotion`, based on `AccessibilityInfo`). |
| `@expo-google-fonts/*` + `expo-font` | Plus Jakarta Sans (Latin), Readex Pro (Arabic). Splash screen is held until fonts and the stored language are ready. |
| i18next / react-i18next | FR (default and fallback) and AR. Keys copied from `frontend/src/i18n/{fr,ar}.ts`, only those needed. |

```
src/
  app/              routes: index (Login), parent/ (_layout tabs, index = Dashboard, 3 "coming soon" tabs)
  components/       AppText, Blob, Reveal, CountUp, ProgressBar, StatusBadge, Button, LanguageSwitch, BottomNav
  theme/tokens.ts   colours, fonts, spacing, radii, type scale, contrastRatio()
  i18n/             fr.ts, ar.ts, index.ts (setupI18n + {{x, bidi}} formatter)
  logic/            pure helpers: bidi, progress, greeting, tagline, validation, dates
  state/            language.ts (RTL + reload), parentData.tsx (demo data provider)
  session/          authService.ts (always "unavailable", no network)
  mock/, types/     copied from the web: demoParent.ts, parent.ts
assets/             brand/athar-logo-new.png, illustrations/*.webp (copied from frontend)
__tests__/          jest-expo tests
```

## RTL and language switching (important)

React Native layout direction is a **process-level native setting**: `I18nManager.forceRTL()` only takes effect
after a reload. `src/state/language.ts` therefore does this when you tap the language button:

1. saves the choice (AsyncStorage `athar.lang`) and switches the i18next language;
2. if the direction changes, calls `I18nManager.allowRTL/forceRTL`, then **reloads** with `expo-updates`' `reloadAsync()`;
3. if that is unavailable, falls back to `DevSettings.reload()` in development;
4. if neither works, shows the message *"Close and reopen the app to apply the writing direction"* (FR/AR).

On launch the stored language is applied before the first screen is shown. On **web** there is no reload: the
`<html dir lang>` attributes are set instead. The UI uses logical properties (`start`/`end`, `borderStart…`) so it mirrors correctly.

Names are isolated with Unicode FSI/PDI (`{{name, bidi}}` in strings, `isolate()` in code) so a Latin name inside
an Arabic sentence cannot reorder the surrounding text.

## Accessibility

Touch targets are at least 44 pt, controls carry `accessibilityRole`/`accessibilityLabel`, progress bars expose
`accessibilityValue`, alerts are live regions. Text/background pairs are checked by `__tests__/tokens.test.ts` (all ≥ 4.5:1).
Deliberate deviations from the web: the three big counters use the darker "ink" colours (the raw cerulean/marigold/leaf only
colour the divider rules) because raw cerulean on the page background is below 3:1; buttons use navy text on the bright fills.

## Verification status (be honest)

Verified: typecheck, jest tests, and the app rendering in **Expo web** (a browser approximation: not the native renderer).
**Not verified on a real device or emulator:** native font rendering, Reanimated animations on the UI thread,
reduce-motion behaviour, `I18nManager` RTL flip and the reload, bidi alignment of Arabic names inside French rows on Android,
keyboard avoidance, safe-area insets, the splash screen. Please test on Expo Go / an emulator before relying on any of these.

## Known limitations

- Child profiles, appointments and notifications tabs are "coming soon" placeholders (out of scope; Student Profile / Support Roadmap are not started).
- "Forgot password" shows the honest "service not connected" message; there is no reset flow.
- Blob "morphing" is approximated by slow scale/rotation/float, not true path interpolation.
- The logo PNG's own background is `#17263B` (2 levels off brand navy `#19273C`); the login header uses that value so the logo shows no box.
- Arabic names inside French text use the system font fallback (Plus Jakarta Sans has no Arabic glyphs).

## Screenshots

`docs/screenshots/*.png` (FR and AR, 390x844 @2x): `login-*`, `dashboard-*`. They were captured from **Expo web** with headless
Edge (Playwright). Expo web is only an approximation of native: fonts, animations, safe areas and RTL are rendered by
react-native-web/CSS, not by the iOS/Android renderers. Child "Élève Démo B" intentionally shows "Pas encore de données" (no recorded actions), not 0%.
Note: `expo start` in CI mode (`CI=1`) does not watch files; restart it to pick up changes.

## Checks run

```powershell
npm run typecheck   # tsc --noEmit            -> passes
npm test            # jest-expo               -> 5 suites, 70 tests pass
npx expo lint       #                          -> 0 errors, 1 warning (i18next named-export style)
npx expo-doctor     #                          -> 20/20 checks passed
```

## Connecting to the backend (athar-backend)

By default the app calls nothing (login says "unavailable"; the demo button shows synthetic data).
To use the real FastAPI backend (repo `noh-rgb/ATHAR`, folder `athar-backend`):

```powershell
# 1) backend (in athar-backend): python -m app.seed ; then allow your Expo web origin if you use it
$env:ATHAR_CORS_ORIGINS='http://localhost:5173,http://localhost:8099'
python -m uvicorn app.main:app --port 8000

# 2) mobile
cd C:\Users\user\ATHAR\mobile
$env:EXPO_PUBLIC_API_URL='http://localhost:8000'   # Expo web / iOS simulator
npx expo start
```

- Android emulator: use `http://10.0.2.2:8000`. A physical phone: use your PC's LAN IP (`http://192.168.x.x:8000`) and start uvicorn with `--host 0.0.0.0`. Native apps are not subject to CORS; Expo web is.
- Login = `POST /auth/login`; the dashboard = `GET /me/student`. Only the backend role `family` (parent) is accepted; every other role is refused and its token dropped. Demo accounts and the demo password are in the backend README (e.g. `famille0002@athar.demo`).
- The token is kept in memory only (closing the app signs out; the backend has no refresh, tokens last 15 min).
- Known gaps (no backend endpoint): child name (only the pseudonymised id is exposed), notifications, appointments, recent activity, questionnaire due dates. The pupil avatar defaults to the boy illustration because the backend has no gender field.
- Verified: unit tests with a mocked `fetch`, and a real login + `GET /me/student` against the running backend from Expo web. Not verified on a native device/emulator.
