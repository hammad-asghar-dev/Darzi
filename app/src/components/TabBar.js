// The bar at the bottom. HCI: recognition - icons always have words under them.
import Feather from "@expo/vector-icons/Feather";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../theme";

// tabs is a list of [screen, title, icon, number to show on the icon]
export function TabBar({ tabs }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.white }, tabBarActiveTintColor: colors.maroon, tabBarInactiveTintColor: colors.muted, tabBarHideOnKeyboard: true, tabBarLabelPosition: "below-icon",
      tabBarStyle: { height: 64 + bottom, paddingTop: 6, paddingBottom: 6 + bottom, backgroundColor: colors.white, borderTopWidth: 1, borderColor: colors.line, elevation: 0, shadowOpacity: 0 },
      tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 13 } }}>
      {tabs.map(([name, title, icon, count]) => <Tabs.Screen key={name} name={name} options={{ title, tabBarBadge: count || undefined, tabBarBadgeStyle: { backgroundColor: colors.maroon, color: colors.white, fontFamily: fonts.medium }, tabBarAccessibilityLabel: count ? `${title}, ${count} new` : title, tabBarIcon: ({ color }) => <Feather name={icon} size={22} color={color} /> }} />)}
    </Tabs>
  );
}
