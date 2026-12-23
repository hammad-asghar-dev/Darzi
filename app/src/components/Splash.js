// 1. Splash. Shown while the app checks the login, and when there is no internet at the start.
import { useEffect, useRef } from "react";
import { Animated, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SvgXml } from "react-native-svg";
import { Button, Txt } from "./Base";
import { LOGO } from "./drawings";
import { useSession } from "../lib/session";
import { colors } from "../theme";

export function Splash() {
  const { state, retry } = useSession();
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: false }).start(); }, [fade]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.maroon, alignItems: "center", justifyContent: "center", padding: 24 }}>
      <StatusBar style="light" />
      <Animated.View style={{ opacity: fade, alignItems: "center" }}>
        <SvgXml xml={LOGO} width={88} height={88} aria-hidden />
        <Txt kind="h1" color={colors.cream} style={{ fontSize: 40, lineHeight: 52, marginTop: 8 }}>Darzi</Txt>
      </Animated.View>
      {state === "error" ? (
        <View style={{ marginTop: 32, gap: 16, alignItems: "center" }}>
          <Txt color={colors.white} style={{ textAlign: "center" }}>No internet connection. Check your connection and try again.</Txt>
          <Button outline title="Try again" onPress={retry} /></View>) : null}
    </View>
  );
}
