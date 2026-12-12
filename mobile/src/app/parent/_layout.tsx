import { Redirect, Tabs } from "expo-router";
import { BottomNav } from "../../components/BottomNav";
import { getMode } from "../../session/session";
import { ParentDataProvider } from "../../state/parentData";

export default function ParentLayout() {
  if (getMode() === null) return <Redirect href="/" />; // no demo choice and no successful login: back to the login screen
  return (
    <ParentDataProvider>
      <Tabs tabBar={(p) => <BottomNav {...p} />} screenOptions={{ headerShown: false }}>
        <Tabs.Screen name="index" />
        <Tabs.Screen name="children" />
        <Tabs.Screen name="appointments" />
        <Tabs.Screen name="notifications" />
      </Tabs>
    </ParentDataProvider>
  );
}
