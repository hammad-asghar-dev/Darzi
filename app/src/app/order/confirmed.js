// 12. The order is placed. Back goes to Home, never to checkout.
import { useEffect } from "react";
import { BackHandler, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Icon, Txt } from "../../components/Base";
import { Facts } from "../../components/Cards";
import { Screen } from "../../components/Screen";
import { dateText } from "../../lib/format";
import { colors } from "../../theme";

const goHome = () => { router.dismissTo("/home"); return true; };
export default function Confirmed() {
  const { id, no, shop, address, readyBy, own } = useLocalSearchParams();
  useEffect(() => { const listener = BackHandler.addEventListener("hardwareBackPress", goHome); return () => listener.remove(); }, []);
  return (
    <Screen>
      <View style={{ alignItems: "center", marginTop: 40, marginBottom: 24, gap: 16 }}>
        <View aria-hidden style={{ width: 64, height: 64, borderRadius: 32, borderWidth: 2, borderColor: colors.success, alignItems: "center", justifyContent: "center" }}><Icon name="check" size={32} color={colors.success} /></View>
        <Txt kind="h1">Order placed</Txt></View>
      <Facts rows={[["Order number", no], ["Tailor", shop], ["You need it by", dateText(readyBy)]]} />
      <Txt style={{ marginVertical: 20 }}>{own ? `Please take your fabric to the shop: ${address}.` : "The tailor can see your order now. We will show you here when they start cutting."}</Txt>
      <View style={{ gap: 12 }}><Button title="Track order" onPress={() => router.replace(`/track/${id}`)} /><Button outline title="Back to home" onPress={goHome} /></View>
    </Screen>
  );
}
