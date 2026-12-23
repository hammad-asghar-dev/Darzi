// The shop's plan and its invoices. Demo only: no real money is taken.
import { useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Button, Icon, Txt } from "../../components/Base";
import { Facts } from "../../components/Cards";
import { Sheet } from "../../components/Account";
import { askUser, toast } from "../../components/Messages";
import { ErrorBox, Loading, Screen, Section } from "../../components/Screen";
import { LimitNotice, ShopWaiting, UsageBar, planNote } from "../../components/ShopParts";
import { PLANS, ordersUsed } from "../../lib/config";
import { changePlan, getInvoices } from "../../lib/db";
import { dateText, rupees } from "../../lib/format";
import { useShop } from "../../lib/shop";
import { useLoad } from "../../lib/useLoad";
import { colors, TOUCH } from "../../theme";

const ORDER = Object.keys(PLANS);
const invoiceNo = (i) => i.id === "first" ? "INV-0001" : "INV-" + i.id.slice(0, 6).toUpperCase();

export default function Billing() {
  const { shop, designs, ready } = useShop();
  const { data: invoices, failed, reload } = useLoad(() => shop ? getInvoices(shop.id) : [], shop?.id);
  const [busy, setBusy] = useState("");
  const [open, setOpen] = useState(null);
  if (!ready || !designs) return <ShopWaiting title="Billing" back />;
  const plan = PLANS[shop.plan], current = ORDER.indexOf(shop.plan);

  async function choose(id) {
    const next = PLANS[id], up = ORDER.indexOf(id) > current;
    // HCI: error prevention - explain what does not fit before a smaller plan is chosen
    if (designs.length > next.designs) {
      if (await askUser({ title: `${next.name} is too small`, text: `You have ${designs.length} designs and ${next.name} allows ${next.designs}. Delete ${designs.length - next.designs} first.`, yes: "Go to my designs", no: "Close" })) router.navigate("/shop/designs");
      return;
    }
    const full = ordersUsed(shop) >= next.orders ? ` You already have ${ordersUsed(shop)} orders this month, so customers cannot order until next month.` : "";
    if (!await askUser({ title: `${up ? "Upgrade" : "Downgrade"} to ${next.name}?`, text: `The new price is ${rupees(next.price)} a month, starting today.${full} This is a demo, no real payment is taken.`, yes: up ? "Upgrade" : "Downgrade", no: "Keep my plan" })) return;
    setBusy(id);
    try { await changePlan(shop.id, id); toast(`You are now on the ${next.name} plan`); reload(); }
    catch { toast("Your plan was not changed. Check your internet and try again.", "error"); }
    setBusy("");
  }
  return (
    <Screen back title="Billing">
      <LimitNotice shop={shop} link={false} />
      <Txt color={colors.muted}>Demo billing. No real payment is taken.</Txt>
      <Section title={`${plan.name} plan`} style={{ marginTop: 16 }}><Txt kind="strong">{rupees(plan.price)} a month</Txt>
        <Txt kind="small" color={colors.muted}>{plan.price ? "Renews on" : "Next month starts for you on"} {dateText(shop.planRenewsAt)}</Txt>
        <UsageBar used={ordersUsed(shop)} max={plan.orders} word="orders this month" /><UsageBar used={designs.length} max={plan.designs} word="designs" /></Section>
      <Section title="Change plan">{ORDER.map((id, i) => (
        <View key={id} style={{ paddingVertical: 14, borderBottomWidth: 1, borderColor: colors.line, gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}><Txt kind="h3">{PLANS[id].name}</Txt><Txt kind="strong">{rupees(PLANS[id].price)} a month</Txt></View>
          <Txt color={colors.muted}>{planNote(id)}</Txt>
          {i === current ? <Txt kind="strong" color={colors.success}>Your plan</Txt>
            : <Button outline={i < current} title={i > current ? "Upgrade" : "Downgrade"} label={`${i > current ? "Upgrade" : "Downgrade"} to ${PLANS[id].name}`} busy={busy === id} disabled={!!busy} busyText="Saving" onPress={() => choose(id)} />}</View>))}</Section>
      <Section title="Invoices">{failed ? <ErrorBox text="We could not load your invoices." onRetry={reload} /> : !invoices ? <Loading rows={1} />
        : invoices.map((i) => (
          <Pressable key={i.id} accessibilityRole="button" accessibilityLabel={`Invoice of ${dateText(i.date)}, ${PLANS[i.plan].name}, ${rupees(i.amount)}`} onPress={() => setOpen(i)} style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: TOUCH + 12, borderBottomWidth: 1, borderColor: colors.line }}>
            <View style={{ flex: 1 }}><Txt>{dateText(i.date)}</Txt><Txt kind="small" color={colors.muted}>{PLANS[i.plan].name}, {i.status}</Txt></View><Txt>{rupees(i.amount)}</Txt><Icon name="chevron-right" size={20} color={colors.muted} /></Pressable>))}</Section>
      <Sheet title={open ? `Invoice ${invoiceNo(open)}` : ""} open={!!open} onClose={() => setOpen(null)}>
        {open ? <><Txt kind="strong">Darzi</Txt><Txt color={colors.muted} style={{ marginBottom: 16 }}>Student project</Txt>
          <Facts rows={[["For", shop.name], ["Address", `${shop.address}, ${shop.city}`], ["Date", dateText(open.date)], ["Plan", `${PLANS[open.plan].name}, one month`], ["Status", open.status], ["Total", rupees(open.amount)]]} />
          <Txt color={colors.muted} style={{ marginTop: 16 }}>This is a demo invoice. No money was taken.</Txt></> : null}</Sheet>
    </Screen>
  );
}
