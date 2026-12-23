// The customer's screens at the bottom bar
import { TabBar } from "../../components/TabBar";

export default function CustomerTabs() {
  return <TabBar tabs={[["home", "Home", "home"], ["designs", "Designs", "grid"], ["orders", "Orders", "shopping-bag"], ["profile", "Profile", "user"]]} />;
}
