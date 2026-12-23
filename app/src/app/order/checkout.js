// 11. Last step: delivery, date and "Place order"
import { createElement, useState } from "react";
import { Platform, View } from "react-native";
import { router } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Button, Chip, Choice, ErrorText, Field, Group, Photo, Tick, Txt } from "../../components/Base";
import { Facts, OptionFacts, OrderStepper, PriceBox } from "../../components/Cards";
import { ErrorBox, Loading, Screen, StateBox } from "../../components/Screen";
import { CITIES, EXTRA_PRICES, orderPrice, shopIsFull } from "../../lib/config";
import { getShop, placeOrder } from "../../lib/db";
import { dateText, dayFromNow, dayKey, plural, rupees } from "../../lib/format";
import { useOrderDraft } from "../../lib/orderDraft";
import { useSession } from "../../lib/session";
import { useLoad } from "../../lib/useLoad";
import { colors, fonts, radius, TOUCH } from "../../theme";

const FULL = "This tailor is not taking more orders this month. Please choose another tailor.";
const checkPhone = (v) => /^03\d{2}-?\d{7}$/.test(v.trim()) ? "" : "Enter 11 numbers that start with 03. Example: 0300-1234567";
const checkAddress = (v) => v.trim().length >= 8 ? "" : "Enter your house, street and area.";

export default function Checkout() {
  const { profile } = useSession();
  const { draft, saveDraft, clearDraft } = useOrderDraft();
  const { data: shop, failed, reload } = useLoad(() => draft ? getShop(draft.design.shopId) : null);
  const [touched, setTouched] = useState({});
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [details, setDetails] = useState(false);
  const browse = () => router.navigate("/designs");
  if (busy === "placed") return <Screen title="Checkout"><Loading /></Screen>;
  if (!draft?.measurements || !draft.options) return <Screen back title="Checkout"><StateBox text="Choose a design, measurements and style first." action="Browse designs" onPress={browse} /></Screen>;
  if (failed) return <Screen back title="Checkout"><ErrorBox text="We could not load the shop. Check your internet connection." onRetry={reload} /></Screen>;
  if (shop === undefined) return <Screen back title="Checkout"><Loading /></Screen>;
  if (!shop || shopIsFull(shop)) return <Screen back title="Checkout"><StateBox text={shop ? FULL : "This shop is no longer on Darzi."} action="Browse designs" onPress={browse} /></Screen>;

  const { design, options, measurements } = draft;
  const first = dayFromNow(design.deliveryDays), last = dayFromNow(365);
  const d = { method: "pickup", address: "", city: shop.city, phone: "", readyBy: dayKey(first), ...draft.delivery };
  const set = (changes) => { setProblem(""); saveDraft({ delivery: { ...d, ...changes } }); };
  const home = d.method === "delivery";
  const price = orderPrice(design.basePrice, options, d.method);
  // HCI: error prevention - "Place order" works only when everything is filled in, and says what is missing
  const left = [...(home && checkAddress(d.address) ? ["your address"] : []), ...(checkPhone(d.phone) ? ["your mobile number"] : []),
    ...(d.readyBy < dayKey(first) || d.readyBy > dayKey(last) ? ["a date"] : []), ...(terms ? [] : ["the tick box"])];

  async function place() {
    if (left.length || busy) return;
    setBusy(true);
    setProblem("");
    const digits = d.phone.trim().replace("-", "");
    try {
      const order = await placeOrder(profile, { designId: design.id, measurements, options, delivery: { method: d.method, address: home ? d.address.trim() : null, city: home ? d.city : null,
        phone: digits.slice(0, 4) + "-" + digits.slice(4), readyBy: d.readyBy } });
      setBusy("placed");
      // Close the order screens first, so Back never returns to checkout
      router.dismissAll();
      router.push({ pathname: "/order/confirmed", params: { id: order.id, no: order.orderNo, shop: shop.name, address: `${shop.address}, ${shop.city}`, readyBy: d.readyBy, own: options.fabricSource === "own" ? "1" : "" } });
      clearDraft();
    } catch (error) {
      setBusy(false);
      setProblem({ "shop-full": FULL, "design-missing": "The shop has removed this design. Please choose another one." }[error.message] || "Your order was not placed. Check your internet connection and try again.");
    }
  }
  return (
    <Screen back title="Checkout" onBack={() => { if (!busy) router.back(); }} bar={
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Txt>Total</Txt><Txt kind="strong">{rupees(price.total)}</Txt></View>
        {problem ? <ErrorText>{problem}</ErrorText> : left.length ? <Txt kind="small" color={colors.muted}>Still needed: {left.join(", ")}.</Txt> : null}
        <Button title="Place order" disabled={left.length > 0} busy={!!busy} busyText="Placing order" onPress={place} /></View>}>
      <OrderStepper current={2} />
      <Group title="How do you want to get your clothes?"><View style={{ gap: 10 }}>
        <Choice title="Pick up from the shop" note={`${shop.address}, ${shop.city}`} on={!home} onPress={() => set({ method: "pickup" })} />
        <Choice title="Home delivery" note={`+ ${rupees(EXTRA_PRICES.homeDelivery)}`} on={home} onPress={() => set({ method: "delivery" })} /></View></Group>
      {home ? <><Field label="House, street and area" autoComplete="street-address" maxLength={150} value={d.address} onChangeText={(address) => set({ address })} onBlur={() => setTouched({ ...touched, address: true })} error={touched.address && d.address ? checkAddress(d.address) : ""} />
        <Group title="City"><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{CITIES.map((c) => <Chip key={c} title={c} on={d.city === c} onPress={() => set({ city: c })} />)}</View></Group></> : null}
      <Field label="Mobile number" keyboardType="phone-pad" inputMode="tel" autoComplete="tel" maxLength={12} help="The tailor may call you about the order. Example: 0300-1234567"
        value={d.phone} onChangeText={(phone) => set({ phone })} onBlur={() => setTouched({ ...touched, phone: true })} error={touched.phone && d.phone ? checkPhone(d.phone) : ""} />
      <DateField value={d.readyBy} first={first} last={last} onChange={(readyBy) => set({ readyBy })} help={`This design takes ${plural(design.deliveryDays, "day")}, so the first possible date is ${dateText(first)}.`} />
      <Group title="Payment"><View style={{ gap: 10 }}><Choice on title="Cash on delivery" note="Pay when you get your clothes" /><Choice disabled title="Bank card" note="Coming soon" /></View></Group>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}><Photo url={design.images[0]} width={160} style={{ width: 64, height: 80 }} />
        <View style={{ flex: 1 }}><Txt kind="h3">{design.title}</Txt><Txt kind="small" color={colors.muted}>{shop.name}, {shop.city}</Txt></View></View>
      <Button outline icon={details ? "chevron-up" : "chevron-down"} title={details ? "Hide order details" : "See order details"} onPress={() => setDetails(!details)} style={{ marginVertical: 12 }} />
      {details ? <View style={{ marginBottom: 12 }}><Facts rows={[["Measurements", measurements.label]]} /><OptionFacts options={options} /><PriceBox price={price} options={options} /></View> : null}
      <Tick on={terms} onPress={() => setTerms(!terms)}>I have checked my measurements. I can cancel for free until the tailor starts cutting.</Tick>
    </Screen>
  );
}

// The phone's own date picker. A browser has its own date box.
function DateField({ value, first, last, onChange, help }) {
  const [open, setOpen] = useState(false);
  const label = "When do you need it?";
  return (
    <View style={{ marginBottom: 24 }}><Txt style={{ fontFamily: fonts.medium, marginBottom: 6 }}>{label}</Txt>
      {Platform.OS === "web" ? createElement("input", { type: "date", "aria-label": label, value, min: dayKey(first), max: dayKey(last), onChange: (e) => onChange(e.target.value),
        style: { minHeight: TOUCH, padding: "0 14px", font: "16px " + fonts.body, color: colors.charcoal, border: `1px solid ${colors.fieldLine}`, borderRadius: radius, boxSizing: "border-box", width: "100%", background: "#fff" } })
        : <Button outline icon="calendar" title={dateText(value)} label={`${label} ${dateText(value)}. Change date`} onPress={() => setOpen(!open)} />}
      {open ? <DateTimePicker mode="date" display={Platform.OS === "ios" ? "inline" : "default"} accentColor={colors.maroon} value={new Date(value + "T12:00:00")} minimumDate={first} maximumDate={last}
        onValueChange={(_, date) => { if (Platform.OS === "android") setOpen(false); onChange(dayKey(date)); }} onDismiss={() => setOpen(false)} /> : null}
      <Txt kind="small" color={colors.muted} style={{ marginTop: 6 }}>{help}</Txt></View>
  );
}
