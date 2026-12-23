// The tailor's screens at the bottom bar. The number on Orders is how many are new.
import { TabBar } from "../../../components/TabBar";
import { inGroup, useShop } from "../../../lib/shop";

export default function ShopTabs() {
  const { orders } = useShop();
  return <TabBar tabs={[["home", "Home", "home"], ["orders", "Orders", "shopping-bag", orders ? inGroup(orders, "new").length : 0], ["designs", "Designs", "grid"], ["profile", "Shop", "user"]]} />;
}
