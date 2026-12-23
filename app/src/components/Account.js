// The parts used by both profile screens: customer and tailor
import { useState } from "react";
import { Modal, Pressable, ScrollView, Switch, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Icon, IconButton, Initial, Segments, Txt } from "./Base";
import { askUser, toast } from "./Messages";
import { useSession } from "../lib/session";
import { useSettings } from "../lib/settings";
import { colors, TOUCH } from "../theme";

export const Person = ({ name, note }) => (
  <View style={{ flexDirection: "row", gap: 16, alignItems: "center", marginBottom: 16 }}><Initial name={name} size={64} />
    <View style={{ flex: 1 }}><Txt kind="h2">{name}</Txt><Txt color={colors.muted}>{note}</Txt></View></View>
);
export function Row({ icon, title, onPress, children }) {
  const inside = <><Icon name={icon} size={20} color={colors.maroon} /><Txt style={{ flex: 1 }}>{title}</Txt>{children || <Icon name="chevron-right" size={20} color={colors.muted} />}</>;
  const style = { flexDirection: "row", alignItems: "center", gap: 14, minHeight: TOUCH + 8, borderBottomWidth: 1, borderColor: colors.line, paddingVertical: 6 };
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={style}>{inside}</Pressable> : <View style={style}>{inside}</View>;
}

// Messages, help, text size and log out
export function Settings({ messagesTitle, help, about, leaveText }) {
  const { logOut } = useSession();
  const { largeText, orderMessages, change } = useSettings();
  const [page, setPage] = useState(null);
  async function leave() {
    if (!await askUser({ title: "Log out?", text: leaveText, yes: "Log out", no: "Stay" })) return;
    try { await logOut(); } catch { toast("We could not log you out. Please try again.", "error"); }
  }
  return (
    <>
      <Row icon="bell" title={messagesTitle}>
        <Switch accessibilityLabel={messagesTitle} value={orderMessages} onValueChange={(v) => change({ orderMessages: v })} trackColor={{ true: colors.maroon, false: colors.fieldLine }} thumbColor={colors.white} activeThumbColor={colors.white} /></Row>
      <Row icon="help-circle" title="Help" onPress={() => setPage(["Help", help])} />
      <Row icon="info" title="About Darzi" onPress={() => setPage(["About Darzi", about])} />
      {/* HCI: accessibility - larger text on every screen */}
      <Txt kind="h3" style={{ marginTop: 24, marginBottom: 10 }}>Text size</Txt>
      <Segments items={[["normal", "Normal"], ["large", "Large"]]} value={largeText ? "large" : "normal"} onChange={(v) => change({ largeText: v === "large" })} />
      <Button outline icon="log-out" title="Log out" onPress={leave} />
      <Sheet title={page?.[0]} open={!!page} onClose={() => setPage(null)}>
        {page?.[1].map(([q, a]) => <View key={q} style={{ marginBottom: 20 }}><Txt kind="h3">{q}</Txt><Txt style={{ marginTop: 4 }}>{a}</Txt></View>)}</Sheet>
    </>
  );
}
// A page that opens over the screen, with a Close button
export function Sheet({ title, open, onClose, children }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.white, paddingTop: insets.top }}>
        <View style={{ flexDirection: "row", alignItems: "center", paddingLeft: 16, paddingRight: 4, minHeight: 56, borderBottomWidth: 1, borderColor: colors.line }}><Txt kind="h2" style={{ flex: 1 }}>{title}</Txt><IconButton name="x" label="Close" onPress={onClose} /></View>
        <ScrollView contentContainerStyle={{ width: "100%", maxWidth: 640, alignSelf: "center", padding: 16, paddingBottom: 32 + insets.bottom }}>{children}</ScrollView></View>
    </Modal>
  );
}
