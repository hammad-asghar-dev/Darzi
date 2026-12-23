// All orders of this customer. Each one opens Track order.
import { useState } from "react";
import { router } from "expo-router";
import { Segments } from "../../components/Base";
import { OrderCard } from "../../components/Cards";
import { ErrorBox, Loading, Screen, StateBox } from "../../components/Screen";
import { isActive, useOrders } from "../../lib/orders";

const GROUPS = { active: ["Active", isActive, "No active orders. Your next order will show here."], done: ["Completed", (o) => o.status === "Delivered", "No completed orders yet."],
  cancelled: ["Cancelled", (o) => o.status === "Cancelled", "No cancelled orders."] };
export default function Orders() {
  const { orders, failed, retry } = useOrders();
  const [group, setGroup] = useState("active");
  const [, test, empty] = GROUPS[group];
  const list = orders?.filter(test);
  return (
    <Screen tab title="My orders">
      <Segments items={Object.entries(GROUPS).map(([id, [name]]) => [id, name])} value={group} onChange={setGroup} />
      {failed ? <ErrorBox text="We could not load your orders. Check your internet connection." onRetry={retry} /> : !orders ? <Loading />
        : list.length ? list.map((o) => <OrderCard key={o.id} order={o} bar={isActive(o)} />)
          : <StateBox text={empty} action={group === "active" ? "Browse designs" : null} onPress={() => router.navigate("/designs")} />}
    </Screen>
  );
}
