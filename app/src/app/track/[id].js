// 13. One order. The status changes here as soon as the shop changes it on the website.
import { useState } from "react";
import { Pressable, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Icon, Photo, Txt } from "../../components/Base";
import { Facts, OptionFacts, PriceBox, SizeFacts, StatusChip, Timeline } from "../../components/Cards";
import { askUser, toast } from "../../components/Messages";
import { ErrorBox, Loading, Screen, Section, StateBox } from "../../components/Screen";
import { callShop } from "../../lib/callShop";
import { cancelOrder, getShop } from "../../lib/db";
import { dateText } from "../../lib/format";
import { useOrders } from "../../lib/orders";
import { useSession } from "../../lib/session";
import { useLoad } from "../../lib/useLoad";
import { colors, TOUCH } from "../../theme";

export default function Track() {
  const { id } = useLocalSearchParams();
  const { profile } = useSession();
  const { orders, failed, retry } = useOrders();
  const o = orders?.find((x) => x.id === id);
  const { data: shop } = useLoad(() => o ? getShop(o.shopId) : null, o?.shopId);
  const [busy, setBusy] = useState(false);
  if (failed) return <Screen back title="Order"><ErrorBox text="We could not load this order. Check your internet connection." onRetry={retry} /></Screen>;
  if (!orders) return <Screen back title="Order"><Loading /></Screen>;
  if (!o) return <Screen back title="Order not found"><StateBox text="Open the order from your list." action="My orders" onPress={() => router.navigate("/orders")} /></Screen>;

  const cancelled = o.status === "Cancelled", pickup = o.delivery.method === "pickup";
  const heading = cancelled ? "This order was cancelled" : { Received: "The tailor has your order", Cutting: "Your fabric is being cut", Stitching: "Your clothes are being stitched",
    Ready: pickup ? "Ready to pick up" : "Ready, on the way soon", Delivered: "Delivered" }[o.status];
  // HCI: user control and freedom - an order can be cancelled until cutting starts
  async function cancel() {
    if (!await askUser({ title: "Cancel this order?", text: `${o.shopName} will stop working on order ${o.orderNo}. You cannot undo this.`, yes: "Cancel order", no: "Keep order" })) return;
    setBusy(true);
    try { await cancelOrder(o.id, profile.id); toast("Order cancelled"); }
    catch (error) { toast(error.code === "permission-denied" ? "The tailor has already started, so this order cannot be cancelled." : "We could not cancel the order. Please try again.", "error"); }
    setBusy(false);
  }
  return (
    <Screen back title={`Order ${o.orderNo}`}>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}><Photo url={o.design.image} width={240} style={{ width: 80, height: 100 }} />
        <View style={{ flex: 1, gap: 2 }}><Txt kind="h3">{o.design.title}</Txt><Txt kind="small" color={colors.muted}>{o.shopName}{"\n"}Placed {dateText(o.createdAt) || "today"}</Txt>{cancelled ? <StatusChip status={o.status} /> : null}</View></View>
      <View accessibilityLiveRegion="polite" style={{ marginTop: 24 }}><Txt kind="h2">{heading}</Txt></View>
      {cancelled ? <Txt style={{ marginTop: 8 }}>Cancelled on {dateText(o.statusHistory.at(-1).at, true)}. You do not have to pay anything.</Txt>
        : <><Timeline order={o} /><Txt kind="small" color={colors.muted}>You asked for it by {dateText(o.delivery.readyBy)}. This screen updates by itself.</Txt></>}
      <View style={{ marginTop: 20, borderTopWidth: 1, borderColor: colors.line }}>
        <Fold title="Price"><PriceBox price={o.price} options={o.options} /><Txt kind="small" color={colors.muted}>Cash on delivery</Txt></Fold>
        <Fold title="Fabric and style"><OptionFacts options={o.options} /></Fold>
        <Fold title={`Measurements: ${o.measurements.label}`}><SizeFacts values={o.measurements} /></Fold>
        <Fold title={pickup ? "Pick up" : "Home delivery"}><Facts rows={[pickup ? ["Shop", shop ? `${shop.address}, ${shop.city}` : o.shopName] : ["Address", `${o.delivery.address}, ${o.delivery.city}`], ["Your number", o.delivery.phone]]} /></Fold></View>
      <Section title="Need something?"><View style={{ gap: 12, marginTop: 6 }}>
        {shop?.phone ? <Button outline icon="phone" title={`Call ${o.shopName}`} onPress={() => callShop(shop.phone)} /> : null}
        {o.status === "Received" ? <Button outline title="Cancel order" busy={busy} busyText="Cancelling" onPress={cancel} /> : null}</View></Section>
    </Screen>
  );
}
function Fold({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ borderBottomWidth: 1, borderColor: colors.line }}>
      <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={{ flexDirection: "row", alignItems: "center", minHeight: TOUCH + 4 }}>
        <Txt kind="strong" style={{ flex: 1 }}>{title}</Txt><Icon name={open ? "chevron-up" : "chevron-down"} color={colors.maroon} /></Pressable>
      {open ? <View style={{ paddingBottom: 16 }}>{children}</View> : null}</View>
  );
}
