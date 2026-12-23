// The tailor's Home: how many orders, money earned, plan use and the newest orders
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Txt } from "../../../components/Base";
import { Screen, Section, StateBox } from "../../../components/Screen";
import { LimitNotice, ShopOrderCard, ShopWaiting, UsageBar } from "../../../components/ShopParts";
import { PLANS, ordersUsed } from "../../../lib/config";
import { rupees } from "../../../lib/format";
import { inGroup, useShop } from "../../../lib/shop";
import { colors, radius } from "../../../theme";

const Box = ({ number, name, onPress }) => {
  const inside = <><Txt kind="h2">{number}</Txt><Txt kind="small" color={colors.muted}>{name}</Txt></>;
  const style = { flexGrow: 1, flexBasis: "45%", padding: 14, borderWidth: 1, borderColor: colors.line, borderRadius: radius };
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={`${name}: ${number}`} onPress={onPress} style={style}>{inside}</Pressable> : <View accessible style={style}>{inside}</View>;
};

export default function ShopHome() {
  const { shop, orders, designs, ready } = useShop();
  if (!ready) return <ShopWaiting title="My shop" tab />;
  const show = (group) => router.navigate({ pathname: "/shop/orders", params: { group, t: Date.now() } });
  const now = new Date();
  const earned = inGroup(orders, "done").filter((o) => {
    const at = o.statusHistory.at(-1).at.toDate();
    return at.getMonth() === now.getMonth() && at.getFullYear() === now.getFullYear();
  }).reduce((sum, o) => sum + o.price.total, 0);
  const fresh = inGroup(orders, "new");
  return (
    <Screen tab title={shop.name}>
      <LimitNotice shop={shop} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <Box number={fresh.length} name="New orders" onPress={() => show("new")} />
        <Box number={inGroup(orders, "progress").length} name="In progress" onPress={() => show("progress")} />
        <Box number={inGroup(orders, "ready").length} name="Ready" onPress={() => show("ready")} />
        <Box number={rupees(earned)} name="Earned this month" /></View>
      <Section title="New orders" link={orders.length ? "All orders" : null} onLink={() => show("open")}>
        {fresh.length ? fresh.slice(0, 5).map((o) => <ShopOrderCard key={o.id} order={o} />)
          : designs?.length === 0 ? <StateBox text="Add your first design so customers can order." action="Add a design" onPress={() => router.push("/shop/design")} />
            : <StateBox text="No new orders right now. They appear here by themselves." />}</Section>
      <Section title={`${PLANS[shop.plan].name} plan`} link="See billing" onLink={() => router.push("/shop/billing")}>
        <UsageBar used={ordersUsed(shop)} max={PLANS[shop.plan].orders} word="orders this month" /></Section>
    </Screen>
  );
}
