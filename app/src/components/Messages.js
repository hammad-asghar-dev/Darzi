// Short messages at the bottom ("Measurements saved") and questions before important actions.
// Any file can call toast("...") or await askUser({...}); <Messages /> in the root layout shows them.
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Modal, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Icon, Txt } from "./Base";
import { colors, radius } from "../theme";

let showToast = () => {}, showQuestion = () => {};
export const toast = (text, type = "success") => showToast({ text, type });
// HCI: error prevention. Gives true only when the user presses the "yes" button.
export const askUser = (question) => new Promise((answer) => showQuestion({ ...question, answer }));

export function Messages() {
  const [message, setMessage] = useState(null);
  const [question, setQuestion] = useState(null);
  const timer = useRef(null);
  const insets = useSafeAreaInsets();
  useEffect(() => {
    showToast = (m) => {
      setMessage(m);
      if (Platform.OS !== "web") AccessibilityInfo.announceForAccessibility(m.text);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setMessage(null), 4000);
    };
    showQuestion = setQuestion;
    return () => clearTimeout(timer.current);
  }, []);
  const close = (answer) => { question.answer(answer); setQuestion(null); };

  return (
    <>
      {message ? (
        <View pointerEvents="none" role="status" style={{ position: "absolute", left: 16, right: 16, bottom: insets.bottom + 84, alignItems: "center" }}>
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center", maxWidth: 420, paddingVertical: 12, paddingHorizontal: 18, borderRadius: radius, backgroundColor: colors.charcoal }}>
            <Icon name={message.type === "error" ? "alert-circle" : "check"} size={20} color={colors.white} />
            <Txt color={colors.white} style={{ flexShrink: 1 }}>{message.text}</Txt></View></View>) : null}
      <Modal visible={!!question} transparent animationType="fade" onRequestClose={() => close(false)}>
        {question ? (
          <View style={{ flex: 1, justifyContent: "center", padding: 24, backgroundColor: "rgba(43,43,43,0.55)" }}>
            <View accessibilityViewIsModal style={{ width: "100%", maxWidth: 420, alignSelf: "center", padding: 24, borderRadius: radius, backgroundColor: colors.white }}>
              <Txt kind="h2">{question.title}</Txt>
              <Txt style={{ marginTop: 8, marginBottom: 20 }}>{question.text}</Txt>
              <View style={{ gap: 12 }}>
                <Button title={question.yes} onPress={() => close(true)} />
                {question.no === null ? null : <Button outline title={question.no || "Cancel"} onPress={() => close(false)} />}</View>
            </View></View>) : null}
      </Modal>
    </>
  );
}
