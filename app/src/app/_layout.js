// The root of the app: loads fonts, then settings, login and orders, and lists every screen.
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { PlayfairDisplay_600SemiBold } from "@expo-google-fonts/playfair-display/600SemiBold";
import { Splash } from "../components/Splash";
import { Messages } from "../components/Messages";
import { OrderDraftProvider } from "../lib/orderDraft";
import { OrdersProvider } from "../lib/orders";
import { SessionProvider, useSession } from "../lib/session";
import { ShopProvider } from "../lib/shop";
import { SettingsProvider } from "../lib/settings";
import { colors } from "../theme";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, PlayfairDisplay_600SemiBold });
  const ready = loaded || error;                 // if a font fails, the phone's own font is used
  useEffect(() => { if (ready) SplashScreen.hideAsync(); }, [ready]);
  if (!ready) return null;
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <SettingsProvider><SessionProvider><OrdersProvider><ShopProvider><OrderDraftProvider>
        <Screens />
        <Messages />
      </OrderDraftProvider></ShopProvider></OrdersProvider></SessionProvider></SettingsProvider>
    </SafeAreaProvider>
  );
}

function Screens() {
  const { state, profile } = useSession();
  if (state !== "ready") return <Splash />;     // wait for the login check, so the right screens are open from the start
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.white } }}>
        <Stack.Screen name="index" />
        {/* Only before login */}
        <Stack.Protected guard={!profile}>
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="login" />
          <Stack.Screen name="shop-register" options={{ gestureEnabled: false }} />
        </Stack.Protected>
        {/* Only for customers. Logging out closes these screens and opens the first one. */}
        <Stack.Protected guard={profile?.role === "customer"}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="design/[id]" />
          <Stack.Screen name="tailor/[id]" />
          <Stack.Screen name="profiles" options={{ gestureEnabled: false }} />
          <Stack.Screen name="order/measurements" options={{ gestureEnabled: false }} />
          <Stack.Screen name="order/customize" />
          <Stack.Screen name="order/checkout" />
          <Stack.Screen name="order/confirmed" options={{ gestureEnabled: false }} />
          <Stack.Screen name="track/[id]" />
        </Stack.Protected>
        {/* Only for tailors */}
        <Stack.Protected guard={profile?.role === "shop_owner"}>
          <Stack.Screen name="shop/(tabs)" />
          <Stack.Screen name="shop/order/[id]" />
          <Stack.Screen name="shop/design" options={{ gestureEnabled: false }} />
          <Stack.Screen name="shop/details" options={{ gestureEnabled: false }} />
          <Stack.Screen name="shop/billing" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
