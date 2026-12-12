import { PlusJakartaSans_400Regular, PlusJakartaSans_600SemiBold, PlusJakartaSans_800ExtraBold } from "@expo-google-fonts/plus-jakarta-sans";
import { ReadexPro_400Regular, ReadexPro_600SemiBold, ReadexPro_700Bold } from "@expo-google-fonts/readex-pro";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { setupI18n } from "../i18n";
import { ensureDirection, loadStoredLanguage } from "../state/language";
import { colors } from "../theme/tokens";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular, PlusJakartaSans_600SemiBold, PlusJakartaSans_800ExtraBold,
    ReadexPro_400Regular, ReadexPro_600SemiBold, ReadexPro_700Bold,
  });
  const [langReady, setLangReady] = useState(false);

  useEffect(() => {
    (async () => {
      const lang = await loadStoredLanguage();
      setupI18n(lang);
      await ensureDirection(lang); // may reload the app once if the stored language needs the other direction
      setLangReady(true);
    })();
  }, []);

  const ready = (fontsLoaded || !!fontError) && langReady;
  useEffect(() => { if (ready) void SplashScreen.hideAsync(); }, [ready]);
  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas }, animation: "fade" }} />
    </SafeAreaProvider>
  );
}
