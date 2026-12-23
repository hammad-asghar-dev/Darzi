// The small building blocks: text, buttons, form fields, choices and photos.
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";
import { Image } from "expo-image";
import Feather from "@expo/vector-icons/Feather";
import { SvgXml } from "react-native-svg";
import { colors, fonts, radius, TOUCH } from "../theme";
import { useSettings } from "../lib/settings";
import { photoUrl } from "../lib/format";
import { STATUS_ICONS } from "./drawings";

const KINDS = {
  h1: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 36 },
  h2: { fontFamily: fonts.heading, fontSize: 22, lineHeight: 30 },
  h3: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 25 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 25 },
  strong: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 25 },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21 }
};
// All text goes through here, so "Large text" in Profile changes every screen
export function Txt({ kind = "body", color = colors.charcoal, style, ...rest }) {
  const { scale } = useSettings();
  const base = KINDS[kind];
  const heading = kind[0] === "h" ? { accessibilityRole: "header", "aria-level": Number(kind[1]) } : {};
  return <Text {...heading} style={[base, { fontSize: base.fontSize * scale, lineHeight: base.lineHeight * scale, color }, style]} {...rest} />;
}

export const Icon = ({ name, size = 22, color = colors.charcoal }) =>
  <Feather name={name} size={size} color={color} accessibilityElementsHidden importantForAccessibility="no" aria-hidden />;
export function StatusIcon({ name, size = 18, color = colors.charcoal, fill = "none" }) {
  const xml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${fill}" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${STATUS_ICONS[name]}</svg>`;
  return <SvgXml xml={xml} width={size} height={size} aria-hidden />;
}

export function Button({ title, onPress, outline, busy, busyText, disabled, icon, style, label }) {
  const off = disabled || busy;
  const color = off ? colors.muted : outline ? colors.maroon : colors.white;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label || (busy ? busyText : title)} accessibilityState={{ disabled: !!off, busy: !!busy }} disabled={off} onPress={onPress}
      style={({ pressed }) => [{ minHeight: TOUCH, paddingVertical: 11, paddingHorizontal: 20, borderRadius: radius, borderWidth: 1, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center" },
        off ? { backgroundColor: colors.line, borderColor: colors.line }
          : outline ? { backgroundColor: pressed ? colors.cream : colors.white, borderColor: colors.maroon }
            : { backgroundColor: pressed ? colors.maroonDark : colors.maroon, borderColor: colors.maroon }, style]}>
      {busy ? <ActivityIndicator size="small" color={colors.muted} /> : icon ? <Icon name={icon} size={18} color={color} /> : null}
      <Txt kind="strong" color={color} style={{ textAlign: "center", flexShrink: 1 }}>{busy ? busyText : title}</Txt>
    </Pressable>
  );
}
export const LinkText = ({ title, onPress, label, style }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label || title} onPress={onPress} style={[{ minHeight: TOUCH, justifyContent: "center" }, style]}>
    <Txt kind="body" color={colors.maroon} style={{ textDecorationLine: "underline", fontFamily: fonts.medium }}>{title}</Txt>
  </Pressable>
);
export const IconButton = ({ name, label, onPress, color, style }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[{ width: TOUCH, height: TOUCH, alignItems: "center", justifyContent: "center" }, style]}>
    <Icon name={name} size={24} color={color} />
  </Pressable>
);

export const ErrorText = ({ children }) => children ? (
  <View accessibilityLiveRegion="polite" style={{ flexDirection: "row", gap: 6, marginTop: 6 }}>
    <View style={{ paddingTop: 3 }}><Icon name="alert-circle" size={16} color={colors.error} /></View>
    <Txt kind="small" color={colors.error} style={{ flex: 1 }}>{children}</Txt>
  </View>) : null;

// A label, the box, help text and an error. HCI: the label is always visible, never only inside the box.
export function Field({ label, help, error, secret, style, inputRef, multiline, ...input }) {
  const { scale } = useSettings();
  const [focus, setFocus] = useState(false);
  const [shown, setShown] = useState(false);
  return (
    <View style={[{ marginBottom: 18 }, style]}>
      <Txt kind="body" style={{ fontFamily: fonts.medium, marginBottom: 6 }}>{label}</Txt>
      <View style={{ flexDirection: "row", alignItems: "center", borderWidth: focus || error ? 2 : 1, margin: focus || error ? 0 : 1, borderRadius: radius,
        borderColor: error ? colors.error : focus ? colors.maroon : colors.fieldLine, backgroundColor: colors.white }}>
        <TextInput ref={inputRef} accessibilityLabel={label} accessibilityHint={error || help} aria-invalid={!!error} secureTextEntry={secret && !shown} multiline={multiline} {...input}
          onFocus={(e) => { setFocus(true); input.onFocus?.(e); }} onBlur={(e) => { setFocus(false); input.onBlur?.(e); }}
          style={{ flex: 1, minWidth: 0, minHeight: multiline ? 96 : TOUCH, paddingHorizontal: 14, paddingVertical: 10, fontFamily: fonts.body, fontSize: 16 * scale, color: colors.charcoal, outlineStyle: "none", textAlignVertical: multiline ? "top" : "center" }} />
        {secret ? (
          <Pressable accessibilityRole="button" accessibilityLabel={shown ? "Hide password" : "Show password"} onPress={() => setShown(!shown)} style={{ minHeight: TOUCH, minWidth: 64, alignItems: "center", justifyContent: "center" }}>
            <Txt kind="small" color={colors.maroon} style={{ fontFamily: fonts.bold }}>{shown ? "Hide" : "Show"}</Txt></Pressable>) : null}
      </View>
      {help ? <Txt kind="small" color={colors.muted} style={{ marginTop: 6 }}>{help}</Txt> : null}
      <ErrorText>{error}</ErrorText>
    </View>
  );
}

// Filter chip. HCI: a chosen chip has a check mark too, not only a colour.
export const Chip = ({ title, on, onPress, remove, role = "radio" }) => (
  <Pressable accessibilityRole={remove ? "button" : role} accessibilityLabel={remove ? `Remove filter: ${title}` : title} accessibilityState={remove ? undefined : role === "button" ? { selected: on } : { checked: !!on }} onPress={onPress}
    hitSlop={{ top: 4, bottom: 4 }}
    style={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: on ? colors.maroon : colors.fieldLine, backgroundColor: on ? colors.cream : colors.white }}>
    {on && !remove ? <Icon name="check" size={16} color={colors.maroon} /> : null}
    <Txt kind="body" color={on ? colors.maroon : colors.charcoal}>{title}</Txt>
    {remove ? <Icon name="x" size={16} color={colors.maroon} /> : null}
  </Pressable>
);

// One choice in a group, with an optional drawing
export function Choice({ title, note, on, onPress, disabled, drawing, style }) {
  const ink = disabled ? colors.muted : colors.charcoal;
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={note ? `${title}. ${note}` : title} accessibilityState={{ checked: !!on, disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={[{ minHeight: 64, flexDirection: drawing ? "column" : "row", alignItems: "center", gap: drawing ? 8 : 12, padding: 12, borderRadius: radius, borderWidth: on ? 2 : 1, margin: on ? 0 : 1, borderColor: on ? colors.maroon : disabled ? colors.line : colors.fieldLine, backgroundColor: on ? colors.cream : colors.white }, style]}>
      <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: on ? colors.maroon : disabled ? colors.line : colors.fieldLine, alignItems: "center", justifyContent: "center" }}>
        {on ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.maroon }} /> : null}</View>
      {drawing ? <SvgXml width={64} height={48} aria-hidden xml={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 48" fill="none" stroke="${colors.charcoal}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${drawing}</svg>`} /> : null}
      <View style={drawing ? null : { flex: 1 }}>
        <Txt kind="strong" color={ink} style={drawing ? { textAlign: "center" } : null}>{title}</Txt>
        {note ? <Txt kind="small" color={colors.muted}>{note}</Txt> : null}</View>
    </Pressable>
  );
}
export const Group = ({ title, children }) => (
  <View accessibilityRole="radiogroup" accessibilityLabel={title} style={{ marginBottom: 24 }}><Txt kind="h3" style={{ marginBottom: 10 }}>{title}</Txt>{children}</View>
);
// Two or three choices next to each other, for example Log in | Sign up
export const Segments = ({ items, value, onChange }) => (
  <View accessibilityRole="tablist" style={{ flexDirection: "row", borderWidth: 1, borderColor: colors.fieldLine, borderRadius: radius, overflow: "hidden", marginBottom: 20 }}>
    {items.map(([id, title], i) => (
      <Pressable key={id} accessibilityRole="tab" accessibilityLabel={title} accessibilityState={{ selected: id === value }} onPress={() => onChange(id)}
        style={{ flex: 1, minHeight: TOUCH, alignItems: "center", justifyContent: "center", paddingHorizontal: 4, borderLeftWidth: i ? 1 : 0, borderColor: colors.fieldLine, backgroundColor: id === value ? colors.maroon : colors.white }}>
        <Txt kind="strong" color={id === value ? colors.white : colors.charcoal} style={{ fontSize: 15 }}>{title}</Txt></Pressable>))}
  </View>
);
export const Tick = ({ on, onPress, children }) => (
  <Pressable accessibilityRole="checkbox" accessibilityLabel={children} accessibilityState={{ checked: on }} onPress={onPress} style={{ minHeight: TOUCH, flexDirection: "row", gap: 12, alignItems: "center", paddingVertical: 6 }}>
    <View style={{ width: 24, height: 24, borderRadius: 4, borderWidth: 2, borderColor: on ? colors.maroon : colors.fieldLine, backgroundColor: on ? colors.maroon : colors.white, alignItems: "center", justifyContent: "center" }}>
      {on ? <Icon name="check" size={16} color={colors.white} /> : null}</View>
    <Txt style={{ flex: 1 }}>{children}</Txt>
  </Pressable>
);

// A photo in the size we need. A cream box shows while it loads, or if there is no photo.
export const Photo = ({ url, width, alt, style, position = "top" }) => (
  <Image source={photoUrl(url, width) ? { uri: photoUrl(url, width) } : null} contentFit="cover" contentPosition={position} transition={150}
    accessible={!!alt} accessibilityLabel={alt} alt={alt || ""} style={[{ backgroundColor: colors.cream, borderRadius: radius }, style]} />
);
export const Initial = ({ name, size = 48 }) => (
  <View aria-hidden style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" }}>
    <Text allowFontScaling={false} style={{ fontFamily: fonts.heading, fontSize: size * 0.42, color: colors.maroon }}>{name[0].toUpperCase()}</Text></View>
);
