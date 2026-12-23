// A new tailor shop in three steps: account, shop, plan.
// Nothing is saved until the last button, then login, shop and first invoice are made together.
import { useRef, useState } from "react";
import { View } from "react-native";
import { Button, ErrorText, Field, Txt } from "../components/Base";
import { Facts, OrderStepper } from "../components/Cards";
import { toast } from "../components/Messages";
import { Screen } from "../components/Screen";
import { FixList, PlanChoices, ShopFields } from "../components/ShopParts";
import { atLeast, checkEmail, checkNewPassword, checkPhone, checkPrice, checkTypes, cleanPhone, useCarefulBack, useForm } from "../lib/forms";
import { rupees } from "../lib/format";
import { friendlyError, useSession } from "../lib/session";

const STEPS = [["owner", "email", "password", "confirm"], ["name", "city", "address", "phone", "price", "specialties"]];
const NAMES = { owner: "Your name", email: "Email", password: "Password", confirm: "Password again", name: "Shop name", city: "City", address: "Shop address", phone: "Mobile number", price: "Lowest price", specialties: "What you stitch" };

export default function ShopRegister() {
  const { openShop } = useSession();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [loginMade, setLoginMade] = useState(false);
  const [problem, setProblem] = useState("");
  const scroll = useRef(null);
  const form = useForm({ owner: "", email: "", password: "", confirm: "", name: "", city: "", address: "", phone: "", price: "", specialties: [], plan: "free" }, {
    owner: atLeast(2, "Enter your name."), email: checkEmail, password: checkNewPassword,
    confirm: (v, all) => !v ? "Type your password again." : v === all.password ? "" : "The two passwords are not the same.",
    name: atLeast(3, "Enter the name of your shop."), city: (v) => v ? "" : "Choose your city.", address: atLeast(8, "Enter the shop number, market and area."),
    phone: checkPhone, price: checkPrice, specialties: checkTypes
  });
  const { values: v, field } = form;
  const go = (n) => { setStep(n); setProblem(""); scroll.current?.scrollTo({ y: 0, animated: false }); };
  const leave = useCarefulBack(step === 0 && form.changed, busy, step ? () => go(step - 1) : undefined);
  const next = () => { if (form.checkAll(STEPS[step])) go(step + 1); };

  async function open() {
    setBusy(true);
    setProblem("");
    try {
      await openShop(v.owner.trim(), v.email.trim(), v.password, { name: v.name.trim(), city: v.city, address: v.address.trim(), phone: cleanPhone(v.phone),
        about: "", specialties: v.specialties, priceFrom: Number(v.price), openingHours: "", logoUrl: "", coverUrl: "" }, v.plan);
      toast("Welcome! Your shop is open. Add your first design.");
      // The session changes now, and the app opens the tailor's Home by itself (see _layout.js)
    } catch (error) {
      setBusy(false);
      if (error.code === "shop-not-saved") setLoginMade(true);
      else go(0);                                        // the email or password was refused, so go where it can be fixed
      setProblem(friendlyError(error));
    }
  }
  return (
    <Screen back title="Open your shop" onBack={leave} scrollRef={scroll} bar={
      <View><FixList errors={form.errors} names={Object.fromEntries((STEPS[step] || []).map((k) => [k, NAMES[k]]))} />
        {problem ? <View style={{ marginBottom: 10 }}><ErrorText>{problem}</ErrorText></View> : null}
        {step < 2 ? <Button title="Next" onPress={next} /> : <Button title="Open my shop" busy={busy} busyText="Opening your shop" onPress={open} />}</View>}>
      <OrderStepper current={step} names={["Account", "Shop", "Plan"]} />
      {step === 0 ? <>
        <Txt style={{ marginBottom: 16 }}>{loginMade ? "Your login is ready. Only the shop is left." : "A shop needs its own email. Do not use the email of a customer account."}</Txt>
        <Field label="Your name" autoComplete="name" maxLength={60} {...field("owner")} />
        {loginMade ? null : <>
          <Field label="Email" keyboardType="email-address" inputMode="email" autoCapitalize="none" autoCorrect={false} autoComplete="email" {...field("email")} />
          <Field label="Password" secret autoCapitalize="none" autoComplete="new-password" help="Use at least 8 characters." {...field("password")} />
          <Field label="Password again" secret autoCapitalize="none" autoComplete="new-password" {...field("confirm")} /></>}
      </> : step === 1 ? <ShopFields form={form} /> : <>
        <Txt kind="h2" style={{ marginBottom: 6 }}>Choose a plan</Txt>
        <Txt style={{ marginBottom: 12 }}>You can change it later. This is a demo, so no real payment is taken.</Txt>
        <PlanChoices value={v.plan} onChange={(plan) => form.set("plan", plan)} />
        <Txt kind="h2" style={{ marginTop: 28, marginBottom: 6 }}>Check your details</Txt>
        <Facts rows={[["Your name", v.owner.trim()], ["Email", v.email.trim()], ["Shop", v.name.trim()], ["Address", `${v.address.trim()}, ${v.city}`], ["Phone", cleanPhone(v.phone)], ["You stitch", v.specialties.join(", ")], ["Price from", rupees(v.price)]]} />
      </>}
    </Screen>
  );
}
