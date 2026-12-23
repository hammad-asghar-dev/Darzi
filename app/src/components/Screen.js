// The frame of a screen: safe space around the notch, a title with Back, scrolling, and an optional bar at the bottom.
import { KeyboardAvoidingView, RefreshControl, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, IconButton, LinkText, Txt } from "./Base";
import { colors } from "../theme";

export const goBack = () => router.canGoBack() ? router.back() : router.replace("/");

export function Screen({ title, back, onBack = goBack, children, bar, refreshing, onRefresh, scrollRef, padded = true, tab, right }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.white, paddingTop: insets.top }}>
      {title || back ? (
        <View style={{ flexDirection: "row", alignItems: "center", minHeight: 56, paddingLeft: back ? 4 : 16, paddingRight: right ? 4 : 16, borderBottomWidth: 1, borderColor: colors.line }}>
          {back ? <IconButton name="arrow-left" label="Back" onPress={onBack} /> : null}
          <Txt kind={back ? "h3" : "h2"} aria-level={1} style={{ flex: 1, paddingVertical: 8 }}>{title}</Txt>{right}</View>) : null}
      <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" style={{ flex: 1 }}
        contentContainerStyle={{ width: "100%", maxWidth: 640, alignSelf: "center", padding: padded ? 16 : 0, paddingBottom: 32 + (bar || tab ? 0 : insets.bottom) }}
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} colors={[colors.maroon]} tintColor={colors.maroon} /> : undefined}>
        {children}</ScrollView>
      {bar ? <View style={{ borderTopWidth: 1, borderColor: colors.line, backgroundColor: colors.white }}>
        <View style={{ width: "100%", maxWidth: 640, alignSelf: "center", paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 + insets.bottom }}>{bar}</View></View> : null}
    </KeyboardAvoidingView>
  );
}

// Empty and error messages: one plain sentence and one button
export const StateBox = ({ text, action, onPress, outline }) => (
  <View style={{ paddingVertical: 24, gap: 16, alignItems: "flex-start" }}><Txt>{text}</Txt>{action ? <Button title={action} onPress={onPress} outline={outline} /> : null}</View>
);
export const ErrorBox = ({ text, onRetry }) => <View accessibilityLiveRegion="polite"><StateBox text={text} action="Try again" onPress={onRetry} outline /></View>;
// Grey shapes while something loads
export const Loading = ({ rows = 3, height = 88 }) => (
  <View accessibilityLabel="Loading" accessible style={{ gap: 12, paddingVertical: 8 }}>
    {Array.from({ length: rows }, (_, i) => <View key={i} style={{ height, borderRadius: 8, backgroundColor: colors.cream }} />)}</View>
);
export const Section = ({ title, link, onLink, children, style }) => (
  <View style={[{ marginTop: 28 }, style]}>
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
      <Txt kind="h2">{title}</Txt>{link ? <LinkText title={link} onPress={onLink} /> : null}</View>
    {children}</View>
);
