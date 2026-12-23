// 9. Saved measurements: see, add, change and delete
import { useRef, useState } from "react";
import { View } from "react-native";
import { Button, Txt } from "../components/Base";
import { MeasureSteps, valuesOf } from "../components/MeasureSteps";
import { askUser, toast } from "../components/Messages";
import { ErrorBox, Loading, Screen, goBack } from "../components/Screen";
import { deleteMeasurementProfile, getMeasurementProfiles, saveMeasurementProfile } from "../lib/db";
import { dateText } from "../lib/format";
import { useSession } from "../lib/session";
import { useLoad } from "../lib/useLoad";
import { colors } from "../theme";

export default function Profiles() {
  const { profile } = useSession();
  const { data: list, failed, reload, setData } = useLoad(() => getMeasurementProfiles(profile.id));
  const [entry, setEntry] = useState(null);
  const [busy, setBusy] = useState("");
  const back = useRef(null);
  const scroll = useRef(null);
  const change = (changes) => { setEntry((e) => ({ ...e, ...changes })); if ("at" in changes) scroll.current?.scrollTo({ y: 0, animated: false }); };

  // HCI: error prevention - do not lose typed sizes without asking
  async function leave() {
    if (busy) return;
    const changed = JSON.stringify(entry.values) !== entry.start;
    if (changed && !await askUser({ title: "Leave without saving?", text: "Your changes will be lost.", yes: "Leave", no: "Stay" })) return;
    setEntry(null);
  }
  async function done({ label }) {
    setBusy("save");
    try {
      const id = await saveMeasurementProfile(profile.id, { label, sizeType: entry.sizeType, ...entry.values }, entry.id);
      const saved = { ...entry.values, id, label, sizeType: entry.sizeType, updatedAt: new Date() };
      setData([...(list || []).filter((p) => p.id !== id), saved]);
      setEntry(null);
      toast("Measurements saved");
    } catch { toast("We could not save. Check your internet and try again.", "error"); }
    setBusy("");
  }
  async function remove(p) {
    if (!await askUser({ title: `Delete "${p.label}"?`, text: "These saved measurements will be removed. Orders you already placed keep their own copy.", yes: "Delete", no: "Keep" })) return;
    setBusy(p.id);
    try { await deleteMeasurementProfile(profile.id, p.id); setData(list.filter((x) => x.id !== p.id)); toast("Measurements deleted"); }
    catch { toast("We could not delete this. Please try again.", "error"); }
    setBusy("");
  }
  const add = (sizeType) => setEntry({ sizeType, unit: "in", values: {}, start: "{}", at: 0 });

  if (entry) return (
    <Screen back title={entry.id ? entry.label || "Measurements" : "New measurements"} onBack={() => back.current?.()} scrollRef={scroll}>
      <MeasureSteps entry={entry} onChange={change} onLeave={leave} onDone={done} busy={busy === "save"} backRef={back} /></Screen>);
  return (
    <Screen back title="Saved measurements" onBack={goBack}>
      {failed ? <ErrorBox text="We could not load your measurements." onRetry={reload} /> : !list ? <Loading /> : <>
        {list.length ? list.map((p) => (
          <View key={p.id} style={{ paddingVertical: 16, borderBottomWidth: 1, borderColor: colors.line, gap: 12 }}>
            <View><Txt kind="h3">{p.label}</Txt><Txt kind="small" color={colors.muted}>{p.sizeType === "kids" ? "Child" : "Adult"}. Chest {p.chest} in, waist {p.waist} in{p.updatedAt ? `\nLast changed ${dateText(p.updatedAt)}` : ""}</Txt></View>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <Button outline title="See or change" label={`See or change ${p.label}`} style={{ flex: 2 }} onPress={() => setEntry({ id: p.id, label: p.label, sizeType: p.sizeType, unit: "in", values: valuesOf(p), start: JSON.stringify(valuesOf(p)), at: "review" })} />
              <Button outline title="Delete" label={`Delete ${p.label}`} busy={busy === p.id} busyText="Deleting" style={{ flex: 1 }} onPress={() => remove(p)} /></View></View>))
          : <Txt style={{ marginBottom: 8 }}>You have no saved measurements yet. Save them once and use them for every order.</Txt>}
        <Txt kind="h2" style={{ marginTop: 24 }}>Add measurements</Txt>
        <Txt style={{ marginVertical: 8 }}>There are 9 short steps. A drawing shows where to measure each time. You need a soft measuring tape.</Txt>
        <View style={{ gap: 12 }}><Button title="For an adult" onPress={() => add("adult")} /><Button outline title="For a child" onPress={() => add("kids")} /></View></>}
    </Screen>
  );
}
