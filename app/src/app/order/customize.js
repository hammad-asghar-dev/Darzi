// 10. Fabric, collar, cuffs, pockets and stitching. The price at the bottom changes with each choice.
import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Button, Chip, Choice, Field, Group, Txt } from "../../components/Base";
import { OrderStepper } from "../../components/Cards";
import { DRAWINGS } from "../../components/drawings";
import { Screen, StateBox } from "../../components/Screen";
import { EXTRA_PRICES, OPTION_GROUPS, orderPrice } from "../../lib/config";
import { rupees } from "../../lib/format";
import { useOrderDraft } from "../../lib/orderDraft";

export default function Customize() {
  const { draft, saveDraft } = useOrderDraft();
  const fabrics = draft?.design.fabricOptions || [];
  const [options, setOptions] = useState({ fabricSource: "own", fabric: null, stitching: "standard", notes: "",
    ...Object.fromEntries(OPTION_GROUPS.map((g) => [g.key, g.choices[0]])), ...draft?.options });
  if (!draft?.measurements) return <Screen back title="Customize"><StateBox text="Choose a design and add measurements first." action="Browse designs" onPress={() => router.navigate("/designs")} /></Screen>;

  const set = (changes) => {
    const next = { ...options, ...changes };
    next.fabric = next.fabricSource === "tailor" ? next.fabric || fabrics[0] || null : null;
    setOptions(next);
    saveDraft({ options: { ...next, notes: next.notes.trim() } });
  };
  const next = () => { set({}); router.push("/order/checkout"); };
  const price = orderPrice(draft.design.basePrice, options);
  const pick = (key, value) => ({ on: options[key] === value, onPress: () => set({ [key]: value }) });
  return (
    <Screen back title="Customize" bar={
      <View style={{ gap: 10 }}><View accessible accessibilityLiveRegion="polite" style={{ flexDirection: "row", justifyContent: "space-between" }}><Txt>Price so far</Txt><Txt kind="strong">{rupees(price.total)}</Txt></View>
        <Button title="Continue to checkout" onPress={next} /></View>}>
      <OrderStepper current={1} />
      <Group title="Fabric"><View style={{ gap: 10 }}>
        <Choice title="I will provide the fabric" note="Give it to the tailor at the shop" {...pick("fabricSource", "own")} />
        <Choice title="Tailor provides the fabric" note={`+ ${rupees(EXTRA_PRICES.tailorFabric)}`} {...pick("fabricSource", "tailor")} /></View></Group>
      {options.fabricSource === "tailor" && fabrics.length ? <Group title="Which fabric?"><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{fabrics.map((f) => <Chip key={f} title={f} {...pick("fabric", f)} />)}</View></Group> : null}
      {/* HCI: Hick's law - only three choices in each group */}
      {OPTION_GROUPS.map((g) => <Group key={g.key} title={g.label}><View style={{ flexDirection: "row", gap: 8 }}>
        {g.choices.map((c) => <Choice key={c} style={{ flex: 1, paddingHorizontal: 4 }} title={c} drawing={DRAWINGS[g.key][c]} {...pick(g.key, c)} />)}</View></Group>)}
      <Group title="Stitching"><View style={{ gap: 10 }}>
        <Choice title="Standard" note="Strong machine stitching" {...pick("stitching", "standard")} />
        <Choice title="Premium" note={`Extra finishing by hand, + ${rupees(EXTRA_PRICES.premiumStitching)}`} {...pick("stitching", "premium")} /></View></Group>
      <Field label="Notes for the tailor (optional)" multiline maxLength={300} value={options.notes} onChangeText={(notes) => set({ notes })} help={`${300 - options.notes.length} letters left`} />
    </Screen>
  );
}
