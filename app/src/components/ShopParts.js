// Small parts used on the tailor's screens
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Chip, Choice, ErrorText, Field, Group, LinkText, Photo, Txt } from "./Base";
import { StatusChip } from "./Cards";
import { ErrorBox, Loading, Screen } from "./Screen";
import { CATEGORIES, CITIES, PLANS, ordersUsed } from "../lib/config";
import { dateText, firstName, rupees } from "../lib/format";
import { useShop } from "../lib/shop";
import { colors, radius } from "../theme";

// Shown until the shop and its orders have arrived. Gives null when they are ready.
export function ShopWaiting({ title, back, tab }) {
  const { failed, retry } = useShop();
  return <Screen title={title} back={back} tab={tab}>{failed ? <ErrorBox text="We could not load your shop. Check your internet connection." onRetry={retry} /> : <Loading rows={4} />}</Screen>;
}

export const amount = (n, word) => n === Infinity ? `Unlimited ${word}` : `${n} ${word}`;
export const planNote = (id) => `${amount(PLANS[id].orders, "orders a month")}, ${amount(PLANS[id].designs, "designs").toLowerCase()}${id === "pro" ? ", shown first with a Featured badge" : ""}`;

// "14 of 20 orders this month" with a bar. HCI: visibility of system status, with a warning from 80%.
export function UsageBar({ used, max, word }) {
  if (max === Infinity) return <Txt>{used} {used === 1 ? word.replace(/^(\w+)s\b/, "$1") : word} (unlimited)</Txt>;
  const share = used / max;
  return (
    <View style={{ marginTop: 8 }}>
      <Txt>{used} of {max} {word}</Txt>
      <View aria-hidden style={{ height: 8, borderRadius: 4, marginTop: 4, backgroundColor: colors.line, overflow: "hidden" }}>
        <View style={{ width: `${Math.min(share, 1) * 100}%`, height: 8, backgroundColor: share >= 0.8 ? colors.warning : colors.maroon }} /></View>
      {share >= 0.8 ? <Txt kind="small" color={colors.warning} style={{ marginTop: 4 }}>{share >= 1 ? "You have reached the limit." : "You are close to the limit."}</Txt> : null}
    </View>
  );
}
export const Notice = ({ children }) => <View style={{ padding: 16, borderRadius: radius, backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.line, marginBottom: 16 }}>{children}</View>;
export function LimitNotice({ shop, link = true }) {
  const max = PLANS[shop.plan].orders;
  if (ordersUsed(shop) < max) return null;
  return <Notice><Txt kind="strong">Customers cannot order from you now.</Txt><Txt>You have used all {max} orders of the {PLANS[shop.plan].name} plan this month.</Txt>
    {link ? <LinkText title="Upgrade your plan" onPress={() => router.push("/shop/billing")} style={{ alignSelf: "flex-start" }} /> : null}</Notice>;
}

export const ShopOrderCard = ({ order: o }) => (
  <Pressable accessibilityRole="link" accessibilityLabel={`${o.design.title} for ${firstName(o.customerName)}, order ${o.orderNo}, ${o.status}, needed by ${dateText(o.delivery.readyBy)}`} onPress={() => router.push(`/shop/order/${o.id}`)}
    style={{ flexDirection: "row", gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderColor: colors.line }}>
    <Photo url={o.design.image} width={160} style={{ width: 64, height: 80 }} />
    <View style={{ flex: 1, gap: 2 }}>
      <Txt kind="h3">{o.design.title}</Txt>
      <Txt kind="small" color={colors.muted}>{firstName(o.customerName)}, {o.orderNo}{"\n"}Needed by {dateText(o.delivery.readyBy)}</Txt>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 8 }}><StatusChip status={o.status} /><Txt kind="small">{rupees(o.price.total)}</Txt></View></View>
  </Pressable>
);

const Chips = ({ children }) => <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{children}</View>;
// Shop name, city, address, phone, price and types: the same fields when a shop is opened and changed
export function ShopFields({ form }) {
  const { values, errors, set, field } = form;
  const flip = (type) => set("specialties", CATEGORIES.filter((c) => c === type ? !values.specialties.includes(c) : values.specialties.includes(c)));
  return (
    <>
      <Field label="Shop name" maxLength={50} {...field("name")} />
      <Group title="City"><Chips>{CITIES.map((c) => <Chip key={c} title={c} on={values.city === c} onPress={() => set("city", c)} />)}</Chips><ErrorText>{errors.city}</ErrorText></Group>
      <Field label="Shop address" maxLength={150} help="Shop number, market and area" {...field("address")} />
      <Field label="Mobile number" keyboardType="phone-pad" inputMode="tel" maxLength={12} help="Customers call this number. Example: 0300-1234567" {...field("phone")} />
      <Field label="Your lowest stitching price in rupees" keyboardType="number-pad" inputMode="numeric" maxLength={6} {...field("price")} />
      <View style={{ marginBottom: 24 }}><Txt kind="h3" style={{ marginBottom: 10 }}>What do you stitch?</Txt>
        <Chips>{CATEGORIES.map((c) => <Chip key={c} role="checkbox" title={c} on={values.specialties.includes(c)} onPress={() => flip(c)} />)}</Chips><ErrorText>{errors.specialties}</ErrorText></View>
    </>
  );
}
export const PlanChoices = ({ value, onChange }) => <View style={{ gap: 10 }}>{Object.entries(PLANS).map(([id, p]) => (
  <Choice key={id} title={`${p.name}, ${rupees(p.price)} a month`} note={planNote(id)} on={value === id} onPress={() => onChange(id)} />))}</View>;
// The bar under a long form says which fields need fixing, because the message itself may be off the screen
export function FixList({ errors, names }) {
  const wrong = Object.keys(names).filter((k) => errors[k]).map((k) => names[k]);
  return wrong.length ? <View style={{ marginBottom: 10 }}><ErrorText>{`Please check: ${wrong.join(", ")}.`}</ErrorText></View> : null;
}
