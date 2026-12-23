// 8. Measurements for an order: use saved ones, or measure now
import { useRef, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Button, Txt } from "../../components/Base";
import { OrderStepper } from "../../components/Cards";
import { MeasureSteps, valuesOf } from "../../components/MeasureSteps";
import { toast } from "../../components/Messages";
import { ErrorBox, Loading, Screen, StateBox } from "../../components/Screen";
import { sizeTypeFor } from "../../lib/config";
import { getMeasurementProfiles, saveMeasurementProfile } from "../../lib/db";
import { nextMissing } from "../../lib/measure";
import { useOrderDraft } from "../../lib/orderDraft";
import { useSession } from "../../lib/session";
import { useLoad } from "../../lib/useLoad";
import { colors } from "../../theme";

export default function OrderMeasurements() {
  const { profile } = useSession();
  const { draft, saveDraft } = useOrderDraft();
  const { data: all, failed, reload, setData } = useLoad(() => getMeasurementProfiles(profile.id));
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const back = useRef(null);
  const scroll = useRef(null);
  if (!draft) return <Screen back title="Measurements"><StateBox text="Choose a design first. Then add measurements." action="Browse designs" onPress={() => router.navigate("/designs")} /></Screen>;

  const sizeType = sizeTypeFor(draft.design);
  const entry = draft.entry;             // half-finished sizes are kept with the order
  const list = all?.filter((p) => p.sizeType === sizeType);
  const change = (changes) => { saveDraft({ entry: { ...entry, ...changes } }); if ("at" in changes) scroll.current?.scrollTo({ y: 0, animated: false }); };
  const use = (values, label) => { saveDraft({ measurements: { label, sizeType, ...values } }); router.push("/order/customize"); };
  const measure = (start) => { saveDraft({ entry: { sizeType, unit: "in", values: {}, at: 0, ...start } }); setOpen(true); };

  async function done({ label, keep }) {
    if (keep) {
      setBusy(true);
      try {
        const id = await saveMeasurementProfile(profile.id, { label, sizeType, ...entry.values }, entry.id);
        setData([...(all || []).filter((p) => p.id !== id), { ...entry.values, id, label, sizeType }]);
        toast("Measurements saved");
      } catch { setBusy(false); return toast("We could not save. Check your internet and try again.", "error"); }
      setBusy(false);
    }
    const values = entry.values;
    setOpen(false);
    saveDraft({ entry: null, measurements: { label: label || "Not named", sizeType, ...values } });
    router.push("/order/customize");
  }
  if (open && entry) return (
    <Screen back title="Measurements" onBack={() => back.current?.()} scrollRef={scroll}><OrderStepper current={0} />
      <MeasureSteps ordering entry={entry} onChange={change} onLeave={() => { if (!busy) setOpen(false); }} onDone={done} busy={busy} backRef={back} /></Screen>);

  const unfinished = entry && Object.values(entry.values).some(Boolean);
  return (
    <Screen back title="Measurements"><OrderStepper current={0} />
      <Txt color={colors.muted} style={{ marginBottom: 12 }}>For: {draft.design.title}, {draft.design.shopName}</Txt>
      {unfinished ? <View style={{ padding: 16, borderRadius: 8, backgroundColor: colors.cream, gap: 12, marginBottom: 16 }}><Txt>You have unfinished measurements.</Txt>
        <Button outline title="Continue measuring" onPress={() => { const missing = nextMissing(entry.values); if (!missing) change({ at: "review" }); setOpen(true); }} /></View> : null}
      {/* HCI: recognition rather than recall - saved sizes can be used again with one tap */}
      {failed ? <ErrorBox text="We could not load your saved measurements." onRetry={reload} /> : !list ? <Loading rows={2} />
        : list.length ? <><Txt kind="h2">Saved measurements</Txt>{list.map((p) => (
          <View key={p.id} style={{ paddingVertical: 16, borderBottomWidth: 1, borderColor: colors.line, gap: 12 }}>
            <View><Txt kind="h3">{p.label}</Txt><Txt kind="small" color={colors.muted}>Chest {p.chest} in, waist {p.waist} in, shirt length {p.shirtLength} in</Txt></View>
            <View style={{ flexDirection: "row", gap: 12 }}><Button title="Use these" label={`Use these: ${p.label}`} style={{ flex: 1 }} onPress={() => use(valuesOf(p), p.label)} />
              <Button outline title="Change" label={`Change ${p.label}`} style={{ flex: 1 }} onPress={() => measure({ id: p.id, label: p.label, values: valuesOf(p), at: "review" })} /></View></View>))}</>
          : <Txt>You have no saved measurements for {sizeType === "kids" ? "a child" : "an adult"} yet.</Txt>}
      <Txt kind="h2" style={{ marginTop: 24 }}>New measurements</Txt>
      <Txt style={{ marginVertical: 8 }}>There are 9 short steps. A drawing shows where to measure each time. You need a soft measuring tape.</Txt>
      <Button outline={!!list?.length} title="Add new measurements" onPress={() => measure({})} />
    </Screen>
  );
}
