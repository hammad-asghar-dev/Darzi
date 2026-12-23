// 14. Profile and settings
import { router } from "expo-router";
import { Person, Row, Settings } from "../../components/Account";
import { Screen } from "../../components/Screen";
import { useSession } from "../../lib/session";

const HELP = [
  ["How do I measure?", "You need a soft measuring tape. The app shows a drawing for each size. Ask someone to help you, and keep the tape close but not tight."],
  ["Can I give my own fabric?", "Yes. Choose \"I will provide the fabric\" and take it to the shop after you order."],
  ["How do I pay?", "You pay in cash when you get your clothes. This is a student project, so no online payment is taken."],
  ["Can I cancel an order?", "Yes, for free, until the tailor starts cutting. Open the order and press Cancel order."],
  ["What if my clothes do not fit?", "Call the tailor. The number is on your order. The shop has the same measurements that you see."]
];
const ABOUT = [["What is Darzi?", "Darzi is where you order stitched clothes from tailor shops in Pakistan. You choose a design, add your measurements and follow your order."],
  ["Who made it?", "It is a student project for Human-Computer Interaction. The example shops, phone numbers and reviews are not real."],
  ["Do you have a tailor shop?", "Log out and choose Open your shop on the login screen. A shop needs its own email."]];

export default function Profile() {
  const { profile } = useSession();
  return (
    <Screen tab title="Profile">
      <Person name={profile.name} note={profile.email} />
      <Row icon="edit-3" title="Saved measurements" onPress={() => router.push("/profiles")} />
      <Row icon="shopping-bag" title="My orders" onPress={() => router.navigate("/orders")} />
      <Settings messagesTitle="Tell me in the app when my order changes" help={HELP} about={ABOUT} leaveText="Your orders and measurements stay saved in your account." />
    </Screen>
  );
}
