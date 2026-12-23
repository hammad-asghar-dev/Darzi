// All orders of the shop, in groups. New orders appear by themselves.
import { useEffect, useState } from "react";
import { ScrollView } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Chip } from "../../../components/Base";
import { Screen, StateBox } from "../../../components/Screen";
import { ShopOrderCard, ShopWaiting } from "../../../components/ShopParts";
import { ORDER_GROUPS, inGroup, useShop } from "../../../lib/shop";

export default function ShopOrders() {
  const params = useLocalSearchParams();
  const { orders, ready } = useShop();
  const [group, setGroup] = useState("open");
  useEffect(() => { if (params.t && ORDER_GROUPS.some(([id]) => id === params.group)) setGroup(params.group); }, [params.t]);
  if (!ready) return <ShopWaiting title="Orders" tab />;
  const list = inGroup(orders, group);
  return (
    <Screen tab title="Orders">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingBottom: 8 }}>
        {ORDER_GROUPS.map(([id, name]) => <Chip key={id} title={`${name} (${inGroup(orders, id).length})`} on={id === group} onPress={() => setGroup(id)} />)}</ScrollView>
      {list.length ? list.map((o) => <ShopOrderCard key={o.id} order={o} />)
        : <StateBox text={orders.length ? "No orders here." : "No orders yet. New orders appear here by themselves."} action={orders.length ? null : "See my designs"} onPress={() => router.navigate("/shop/designs")} />}
    </Screen>
  );
}
