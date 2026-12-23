// The tailor's designs: add, change and delete
import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Button, LinkText, Photo, Txt } from "../../../components/Base";
import { askUser, toast } from "../../../components/Messages";
import { ErrorBox, Loading, Screen, StateBox } from "../../../components/Screen";
import { Notice, ShopWaiting } from "../../../components/ShopParts";
import { PLANS } from "../../../lib/config";
import { deleteDesign } from "../../../lib/db";
import { plural, rupees } from "../../../lib/format";
import { useShop } from "../../../lib/shop";
import { colors } from "../../../theme";

export default function ShopDesigns() {
  const { shop, designs, designsFailed, loadDesigns, ready } = useShop();
  const [busy, setBusy] = useState("");
  if (!ready) return <ShopWaiting title="My designs" tab />;
  if (!designs) return <Screen tab title="My designs">{designsFailed ? <ErrorBox text="We could not load your designs." onRetry={loadDesigns} /> : <Loading />}</Screen>;
  const { name, designs: max } = PLANS[shop.plan];
  const full = designs.length >= max;
  const open = (id) => router.push({ pathname: "/shop/design", params: id ? { id } : {} });
  async function remove(d) {
    if (!await askUser({ title: `Delete "${d.title}"?`, text: "Customers will not see it any more. Orders you already have are not affected.", yes: "Delete", no: "Keep" })) return;
    setBusy(d.id);
    try { await deleteDesign(d.id); await loadDesigns(); toast("Design deleted"); }
    catch { toast("The design was not deleted. Please try again.", "error"); }
    setBusy("");
  }
  return (
    <Screen tab title="My designs">
      {full ? <Notice><Txt>Your {name} plan allows {max} designs. Upgrade or delete one to add another.</Txt><LinkText title="Upgrade" onPress={() => router.push("/shop/billing")} style={{ alignSelf: "flex-start" }} /></Notice>
        : <Button icon="plus" title="Add a design" onPress={() => open()} />}
      <Txt kind="small" color={colors.muted} style={{ marginTop: 12 }}>{max === Infinity ? plural(designs.length, "design") : `${designs.length} of ${max} designs`}</Txt>
      {designs.length ? designs.map((d) => (
        <View key={d.id} style={{ paddingVertical: 16, borderBottomWidth: 1, borderColor: colors.line, gap: 12 }}>
          <View style={{ flexDirection: "row", gap: 14 }}><Photo url={d.images?.[0]} width={160} style={{ width: 64, height: 80 }} />
            <View style={{ flex: 1 }}><Txt kind="h3">{d.title}</Txt><Txt kind="small" color={colors.muted}>{d.category}, {plural(d.deliveryDays, "day")}</Txt><Txt kind="strong">{rupees(d.basePrice)}</Txt></View></View>
          <View style={{ flexDirection: "row", gap: 12 }}><Button outline title="Change" label={`Change ${d.title}`} style={{ flex: 1 }} onPress={() => open(d.id)} />
            <Button outline title="Delete" label={`Delete ${d.title}`} busy={busy === d.id} busyText="Deleting" style={{ flex: 1 }} onPress={() => remove(d)} /></View></View>))
        : <StateBox text="You have no designs yet. Customers can order only after you add one." />}
    </Screen>
  );
}
