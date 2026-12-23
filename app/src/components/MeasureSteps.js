// Guided measuring: one measurement on each step with a drawing, then a list to check everything.
// Used when ordering (order/measurements) and for saved measurements (profiles).
import { useEffect, useRef, useState } from "react";
import { BackHandler, Pressable, Switch, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { Button, Chip, Field, Txt } from "./Base";
import { MEASURE } from "./drawings";
import { colors, TOUCH } from "../theme";
import { MEASUREMENT_FIELDS } from "../lib/config";
import { checkValue, nextMissing, rangeOf, toInches, toUnit } from "../lib/measure";

const LAST = MEASUREMENT_FIELDS.length - 1;
export const valuesOf = (p) => Object.fromEntries(MEASUREMENT_FIELDS.map((f) => [f.key, p[f.key]]));

// entry is { sizeType, unit, values, id, label, at }. "at" is 0 to 8, or "review".
export function MeasureSteps({ entry, onChange, onLeave, onDone, ordering, busy, backRef }) {
  const { sizeType, unit, values, at } = entry;
  const review = at === "review";
  const complete = !nextMissing(values);
  const back = () => {
    if (review) onLeave();
    else if (complete) onChange({ at: "review" });
    else if (at > 0) onChange({ at: at - 1 });
    else onLeave();
    return true;
  };
  useEffect(() => { if (backRef) backRef.current = back; });
  useEffect(() => {                                                   // the phone's own Back button goes one step back too
    const listener = BackHandler.addEventListener("hardwareBackPress", back);
    return () => listener.remove();
  });
  return review ? <Review {...{ entry, onChange, onDone, ordering, busy }} />
    : <Step key={at + unit} {...{ index: at, sizeType, unit, values, complete, onChange, back }} />;
}

// HCI: Miller's law - nine numbers are split into small steps. The drawing means nothing has to be remembered.
function Step({ index, sizeType, unit, values, complete, onChange, back }) {
  const f = MEASUREMENT_FIELDS[index];
  const [text, setText] = useState(values[f.key] ? String(toUnit(values[f.key], unit)) : "");
  const [error, setError] = useState("");
  const input = useRef(null);
  const [min, max] = rangeOf(f, sizeType, unit);
  useEffect(() => { const t = setTimeout(() => input.current?.focus(), 250); return () => clearTimeout(t); }, []);

  function next() {
    const number = text.trim().replace(",", ".");
    const problem = checkValue(f, number, sizeType, unit);            // HCI: error prevention
    setError(problem);
    if (problem) return input.current?.focus();
    const all = { ...values, [f.key]: toInches(Number(number), unit) };
    onChange({ values: all, at: complete || !nextMissing(all) ? "review" : MEASUREMENT_FIELDS.indexOf(nextMissing(all)) });
  }
  // Keep what was typed when the unit changes, if it is a sensible size
  function changeUnit(to) {
    if (to === unit) return;
    const good = text.trim() && !checkValue(f, text.trim(), sizeType, unit);
    onChange({ unit: to, values: good ? { ...values, [f.key]: toInches(Number(text), unit) } : values });
  }
  return (
    <View>
      <Txt kind="small" color={colors.muted}>Step {index + 1} of {LAST + 1}</Txt>
      <View accessibilityRole="progressbar" accessibilityLabel={`Step ${index + 1} of ${LAST + 1}`} style={{ height: 6, borderRadius: 3, backgroundColor: colors.line, marginTop: 6, marginBottom: 16 }}>
        <View style={{ width: `${(index + 1) / (LAST + 1) * 100}%`, height: 6, borderRadius: 3, backgroundColor: colors.maroon }} /></View>
      <View style={{ flexDirection: "row", gap: 16 }}>
        <View accessible accessibilityRole="image" accessibilityLabel={`Drawing with a dashed line that shows where to measure: ${f.help.toLowerCase()}`}>
          <SvgXml xml={MEASURE[f.image]} width={126} height={220} /></View>
        <View style={{ flex: 1 }}>
          <Txt kind="h2">{f.label}</Txt><Txt style={{ marginBottom: 12 }}>{f.help}.</Txt>
          <View accessibilityRole="radiogroup" accessibilityLabel="Unit" style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            <Chip title="Inches" on={unit === "in"} onPress={() => changeUnit("in")} /><Chip title="Cm" on={unit === "cm"} onPress={() => changeUnit("cm")} /></View></View></View>
      <Field inputRef={input} style={{ marginTop: 16 }} label={`${f.label} in ${unit === "cm" ? "centimetres" : "inches"}`} help={`Usual range: ${min} to ${max} ${unit}`} error={error}
        value={text} onChangeText={(t) => { setText(t); setError(""); }} keyboardType="decimal-pad" inputMode="decimal" returnKeyType="next" onSubmitEditing={next} maxLength={6} selectTextOnFocus />
      <View style={{ flexDirection: "row", gap: 12 }}><Button outline title="Back" onPress={back} style={{ flex: 1 }} />
        <Button title={complete ? "Save and review" : index === LAST ? "Review" : "Next"} onPress={next} style={{ flex: 2 }} /></View>
    </View>
  );
}

function Review({ entry, onChange, onDone, ordering, busy }) {
  const [save, setSave] = useState(true);
  const [error, setError] = useState("");
  const keep = !ordering || save;
  const done = () => {
    const label = (entry.label || "").trim();
    if (keep && !label) return setError("Enter a name so you can find these again.");
    onDone({ label, keep });
  };
  return (
    <View>
      <Txt kind="h2">Check your measurements</Txt>
      <View style={{ marginVertical: 8 }}>{MEASUREMENT_FIELDS.map((f, i) => (
        <Pressable key={f.key} accessibilityRole="button" accessibilityLabel={`Edit ${f.label}, ${toUnit(entry.values[f.key], entry.unit)} ${entry.unit === "cm" ? "centimetres" : "inches"}`} onPress={() => onChange({ at: i })}
          style={{ flexDirection: "row", alignItems: "center", minHeight: TOUCH, borderBottomWidth: 1, borderColor: colors.line }}>
          <Txt style={{ flex: 1 }}>{f.label}</Txt><Txt kind="strong" style={{ width: 84 }}>{toUnit(entry.values[f.key], entry.unit)} {entry.unit}</Txt>
          <Txt color={colors.maroon} style={{ textDecorationLine: "underline" }}>Edit</Txt></Pressable>))}</View>
      {ordering ? (
        <View style={{ flexDirection: "row", alignItems: "center", minHeight: TOUCH, marginBottom: 8 }}><Txt style={{ flex: 1 }}>Save these for next time</Txt>
          <Switch accessibilityLabel="Save these for next time" value={save} onValueChange={setSave} trackColor={{ true: colors.maroon, false: colors.fieldLine }} thumbColor={colors.white} activeThumbColor={colors.white} /></View>) : null}
      {keep ? <Field label="Whose measurements are these?" help="For example Me, Abbu or Sara" error={error} value={entry.label || ""} maxLength={30} autoCorrect={false}
        onChangeText={(label) => { onChange({ label }); setError(""); }} /> : null}
      <Button title={ordering ? "Continue" : "Save"} busy={busy} busyText="Saving" onPress={done} />
    </View>
  );
}
