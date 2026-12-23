// The tailor's shop, billing and settings
import { router } from "expo-router";
import { Person, Row, Settings } from "../../../components/Account";
import { Screen } from "../../../components/Screen";
import { ShopWaiting } from "../../../components/ShopParts";
import { useSession } from "../../../lib/session";
import { useShop } from "../../../lib/shop";

const HELP = [
  ["How do I get orders?", "Add your designs with clear photos and prices. Customers see them at once and can order."],
  ["What do I do with a new order?", "Open it to see the measurements, fabric and style. When you begin, press Start cutting. The customer sees each change at once."],
  ["Can a customer cancel?", "Yes, but only until you start cutting."],
  ["How am I paid?", "The customer pays you in cash. Darzi does not take the money. The monthly plan is a demo and nothing is charged."],
  ["How do I add a photo?", "Find the photo on a website, press and hold it, and open it in a new tab. Copy the link from the top and paste it in the design."]
];
const ABOUT = [["What is Darzi?", "Darzi gives tailor shops in Pakistan an online page. Customers order there, and you see every order in one place."],
  ["App and website", "Both show the same shop. You can use either one with the same login."],
  ["Who made it?", "It is a student project for Human-Computer Interaction. The example shops, phone numbers and reviews are not real."]];

export default function ShopProfile() {
  const { profile } = useSession();
  const { shop, ready } = useShop();
  if (!ready) return <ShopWaiting title="Shop" tab />;
  return (
    <Screen tab title="Shop">
      <Person name={shop.name} note={`${profile.name}\n${profile.email}`} />
      <Row icon="edit-3" title="Shop details" onPress={() => router.push("/shop/details")} />
      <Row icon="credit-card" title="Plan and billing" onPress={() => router.push("/shop/billing")} />
      <Settings messagesTitle="Tell me in the app when an order arrives" help={HELP} about={ABOUT} leaveText="Your shop stays open and customers can still order." />
    </Screen>
  );
}
