// One order for the tailor: what to make, for whom, and its status.
// Changing the status here updates the customer's app and the website at once.
import { useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Choice, LinkText, Photo, Txt } from "../../../components/Base";
import { Facts, OptionFacts, PriceBox, SizeFacts, StatusChip, Timeline } from "../../../components/Cards";
import { askUser, toast } from "../../../components/Messages";
import { Screen, Section, StateBox } from "../../../components/Screen";
import { ShopWaiting } from "../../../components/ShopParts";
import { callShop } from "../../../lib/callShop";
import { STATUSES } from "../../../lib/config";
import { setOrderStatus } from "../../../lib/db";
import { dateText, firstName } from "../../../lib/format";
import { useSession } from "../../../lib/session";
import { useShop } from "../../../lib/shop";
import { colors } from "../../../theme";

const HELP = { Received: "The order goes back to new.", Cutting: "The customer can no longer cancel.", Stitching: "The customer will see that stitching has started.",
  Ready: "The customer will see that the clothes are ready.", Delivered: "This finishes the order. You cannot change it after this." };
const NEXT = { Received: ["Cutting", "Start cutting"], Cutting: ["Stitching", "Start stitching"], Stitching: ["Ready", "Clothes are ready"], Ready: ["Delivered", "Mark as delivered"] };

export default function ShopOrder() {
  const { id } = useLocalSearchParams();
  const { profile } = useSession();
  const { orders, ready } = useShop();
  const [busy, setBusy] = useState(false);
  const [choosing, setChoosing] = useState(false);
  if (!ready) return <ShopWaiting title="Order" back />;
  const o = orders.find((x) => x.id === id);
  if (!o) return <Screen back title="Order not found"><StateBox text="Open the order from your list." action="Orders" onPress={() => router.navigate("/shop/orders")} /></Screen>;
  const next = NEXT[o.status];              // finished orders have no next step and cannot be changed
  const delivery = o.delivery.method === "delivery";

  async function change(status) {
    if (status === o.status || !await askUser({ title: `Change to ${status}?`, text: `Order ${o.orderNo} for ${firstName(o.customerName)}. ${HELP[status]}`, yes: `Yes, ${status}`, no: "Keep as it is" })) return;
    setBusy(true);
    try { await setOrderStatus(o.id, status, profile.id); setChoosing(false); toast(`Order ${o.orderNo}: ${status}`); }
    catch (error) { toast(error.code === "permission-denied" ? "This order is already finished or cancelled." : "The status was not changed. Check your internet and try again.", "error"); }
    setBusy(false);
  }
  return (
    <Screen back title={`Order ${o.orderNo}`} bar={next ? <Button title={next[1]} busy={busy} busyText="Saving" onPress={() => change(next[0])} /> : null}>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}><Photo url={o.design.image} width={240} style={{ width: 80, height: 100 }} />
        <View style={{ flex: 1, gap: 4 }}><Txt kind="h3">{o.design.title}</Txt><Txt kind="small" color={colors.muted}>Ordered {dateText(o.createdAt, true) || "now"}</Txt><StatusChip status={o.status} /></View></View>
      <View style={{ marginTop: 16 }}><Facts rows={[["Customer", o.customerName], ["Needed by", dateText(o.delivery.readyBy)], delivery ? ["Deliver to", `${o.delivery.address}, ${o.delivery.city}`] : ["Pick up", "Customer comes to the shop"], ["Phone", o.delivery.phone]]} /></View>
      <Button outline icon="phone" title={`Call ${firstName(o.customerName)}`} onPress={() => callShop(o.delivery.phone)} style={{ marginTop: 16 }} />
      <Section title="Fabric and style"><OptionFacts options={o.options} forShop /></Section>
      <Section title="Measurements"><Txt color={colors.muted}>{o.measurements.label}{o.measurements.sizeType === "kids" ? " (child)" : ""}</Txt><SizeFacts values={o.measurements} /></Section>
      <Section title="Price"><PriceBox price={o.price} options={o.options} /><Txt kind="small" color={colors.muted}>Cash on delivery</Txt></Section>
      <Section title="Status">{o.status === "Cancelled" ? <Txt>The customer cancelled this order on {dateText(o.statusHistory.at(-1).at, true)}.</Txt> : <Timeline order={o} />}
        {next ? choosing ? <View accessibilityRole="radiogroup" accessibilityLabel="Status" style={{ gap: 10 }}>{STATUSES.map((s) => <Choice key={s} title={s} on={s === o.status} disabled={busy} onPress={() => change(s)} />)}</View>
          : <LinkText title="Choose another status" onPress={() => setChoosing(true)} style={{ alignSelf: "flex-start" }} /> : null}</Section>
    </Screen>
  );
}
