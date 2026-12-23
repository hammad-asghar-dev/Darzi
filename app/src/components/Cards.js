// Designs, tailors and orders, as they appear in lists
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Initial, Photo, StatusIcon, Txt } from "./Base";
import { colors } from "../theme";
import { STATUSES } from "../lib/config";
import { dateText, optionRows, plural, priceRows, rupees } from "../lib/format";
import { toUnit } from "../lib/measure";
import { MEASUREMENT_FIELDS } from "../lib/config";

export const DesignCard = ({ design: d, width }) => (
  <Pressable accessibilityRole="link" accessibilityLabel={`${d.title}, from ${rupees(d.basePrice)}, ${d.shopName}, ready in ${plural(d.deliveryDays, "day")}`} onPress={() => router.push(`/design/${d.id}`)} style={{ width }}>
    <Photo url={d.images?.[0]} width={400} style={{ width: "100%", aspectRatio: 4 / 5 }} />
    <Txt kind="h3" style={{ marginTop: 8, fontSize: 17 }}>{d.title}</Txt>
    <Txt kind="strong">{rupees(d.basePrice)}</Txt>
    <Txt kind="small" color={colors.muted}>{d.shopName}</Txt>
    <Txt kind="small" color={colors.muted}>{d.category}, {plural(d.deliveryDays, "day")}</Txt>
  </Pressable>
);
export const Rating = ({ shop }) => shop.reviewCount ? (
  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}><StatusIcon name="star" size={16} color={colors.gold} fill={colors.gold} /><Txt kind="small">{Number(shop.rating).toFixed(1)}</Txt></View>
) : <Txt kind="small" color={colors.muted}>New shop</Txt>;
export const Featured = () => <View style={{ backgroundColor: colors.gold, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 1, alignSelf: "flex-start" }}><Txt kind="small" style={{ fontFamily: "Inter_600SemiBold" }}>Featured</Txt></View>;
export const ShopRow = ({ shop: s }) => (
  <Pressable accessibilityRole="link" accessibilityLabel={`${s.name}, ${s.city}, ${s.reviewCount ? `${Number(s.rating).toFixed(1)} out of 5 stars` : "new shop"}, from ${rupees(s.priceFrom)}`} onPress={() => router.push(`/tailor/${s.id}`)}
    style={{ flexDirection: "row", gap: 14, alignItems: "center", paddingVertical: 14, borderBottomWidth: 1, borderColor: colors.line }}>
    <Initial name={s.name} />
    <View style={{ flex: 1 }}><Txt kind="h3">{s.name}</Txt><Txt kind="small" color={colors.muted}>{s.city}</Txt>{s.plan === "pro" ? <Featured /> : null}</View>
    <View style={{ alignItems: "flex-end" }}><Rating shop={s} /><Txt kind="small">From {rupees(s.priceFrom)}</Txt></View>
  </Pressable>
);

const STATUS_COLOR = { Received: colors.charcoal, Cutting: colors.warning, Stitching: colors.warning, Ready: colors.success, Delivered: colors.success, Cancelled: colors.error };
// HCI: status is never shown by colour alone - always an icon and a word
export const StatusChip = ({ status }) => (
  <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><StatusIcon name={status.toLowerCase()} color={STATUS_COLOR[status]} /><Txt kind="small" color={STATUS_COLOR[status]} style={{ fontFamily: "Inter_600SemiBold" }}>{status}</Txt></View>
);
export function OrderCard({ order: o, bar }) {
  const step = STATUSES.indexOf(o.status) + 1;
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${o.design.title}, ${o.shopName}, order ${o.orderNo}, ${o.status}, ${rupees(o.price.total)}`} onPress={() => router.push(`/track/${o.id}`)}
      style={{ flexDirection: "row", gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderColor: colors.line }}>
      <Photo url={o.design.image} width={160} style={{ width: 64, height: 80 }} />
      <View style={{ flex: 1, gap: 2 }}>
        <Txt kind="h3">{o.design.title}</Txt>
        <Txt kind="small" color={colors.muted}>{o.shopName}{"\n"}{o.orderNo}, {dateText(o.createdAt) || "today"}</Txt>
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 8 }}><StatusChip status={o.status} /><Txt kind="small">{rupees(o.price.total)}</Txt></View>
        {bar && step ? <View accessible accessibilityLabel={`Step ${step} of 5`} style={{ flexDirection: "row", gap: 4, marginTop: 6 }}>
          {STATUSES.map((s, i) => <View key={s} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < step ? colors.maroon : colors.line }} />)}</View> : null}
      </View>
    </Pressable>
  );
}

export const Facts = ({ rows }) => rows.map(([name, value]) => (
  <View key={name} accessible style={{ flexDirection: "row", gap: 12, paddingVertical: 9, borderBottomWidth: 1, borderColor: colors.line }}>
    <Txt color={colors.muted} style={{ width: "40%" }}>{name}</Txt><Txt style={{ flex: 1, minWidth: 0 }}>{value}</Txt></View>
));
export const OptionFacts = ({ options, forShop }) => <Facts rows={optionRows(options, forShop)} />;
export const SizeFacts = ({ values, unit = "in" }) => <Facts rows={MEASUREMENT_FIELDS.map((f) => [f.label, `${toUnit(values[f.key], unit)} ${unit}`])} />;
export const PriceBox = ({ price, options }) => (
  <View><Facts rows={priceRows(price, options)} />
    <View accessible style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 12 }}><Txt kind="strong">Total</Txt><Txt kind="strong">{rupees(price.total)}</Txt></View></View>
);

// HCI: visibility of system status - shows where you are in the order
export const OrderStepper = ({ current, names = ["Measurements", "Customize", "Checkout"] }) => (
  <View accessible accessibilityLabel={`Step ${current + 1} of 3: ${names[current]}`} style={{ flexDirection: "row", marginBottom: 20 }}>
    {names.map((name, i) => (
      <View key={name} style={{ flex: 1, alignItems: "center", gap: 4 }}>
        <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, alignItems: "center", justifyContent: "center", borderColor: i <= current ? colors.maroon : colors.fieldLine, backgroundColor: i < current ? colors.maroon : colors.white }}>
          <Txt kind="small" color={i < current ? colors.white : i === current ? colors.maroon : colors.muted} style={{ fontFamily: "Inter_600SemiBold" }}>{i < current ? "✓" : i + 1}</Txt></View>
        <Txt kind="small" color={i === current ? colors.charcoal : colors.muted} style={i === current ? { fontFamily: "Inter_600SemiBold" } : null}>{name}</Txt></View>))}
  </View>
);
// Five steps from Received to Delivered, with the time each one happened. HCI: continuity - one line joins the steps.
export function Timeline({ order }) {
  const at = Object.fromEntries(order.statusHistory.map((h) => [h.status, h.at]));
  const now = STATUSES.indexOf(order.status);
  return <View style={{ marginTop: 16 }}>{STATUSES.map((name, i) => {
    const done = i < now || order.status === "Delivered", current = i === now && !done;
    const when = i <= now ? at[name] ? dateText(at[name], true) : "Done" : "Not yet";
    return (
      <View key={name} accessible accessibilityLabel={`${name}: ${current ? "now, " : ""}${when}`} style={{ flexDirection: "row", gap: 14 }}>
        <View style={{ alignItems: "center" }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 2, alignItems: "center", justifyContent: "center", borderColor: i <= now ? colors.maroon : colors.line, backgroundColor: done ? colors.maroon : colors.white }}>
            <StatusIcon name={name.toLowerCase()} color={done ? colors.white : current ? colors.maroon : colors.muted} /></View>
          {i < 4 ? <View style={{ width: 2, flex: 1, minHeight: 24, backgroundColor: i < now ? colors.maroon : colors.line }} /> : null}</View>
        <View style={{ flex: 1, paddingBottom: 16, paddingTop: 4 }}><Txt kind={i <= now ? "strong" : "body"} color={i <= now ? colors.charcoal : colors.muted}>{name}</Txt><Txt kind="small" color={colors.muted}>{when}</Txt></View>
      </View>);
  })}</View>;
}
