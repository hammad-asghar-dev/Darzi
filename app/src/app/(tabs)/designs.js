// 5. Designs: search, filters and a two-column grid. All designs load once, then filtering is instant.
import { useEffect, useMemo, useRef, useState } from "react";
import { FlatList, Modal, Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Chip, Field, Group, IconButton, LinkText, Txt } from "../../components/Base";
import { DesignCard } from "../../components/Cards";
import { ErrorBox, Loading, StateBox } from "../../components/Screen";
import { CATEGORIES } from "../../lib/config";
import { getDesigns } from "../../lib/db";
import { plural, rupees } from "../../lib/format";
import { useLoad } from "../../lib/useLoad";
import { colors } from "../../theme";

const EMPTY = { q: "", category: "", min: "", max: "", days: "", sort: "popular", shop: "" };
const SORTS = { popular: ["Popular", (a, b) => b.popularity - a.popularity], low: ["Lowest price", (a, b) => a.basePrice - b.basePrice],
  high: ["Highest price", (a, b) => b.basePrice - a.basePrice], fast: ["Fastest", (a, b) => a.deliveryDays - b.deliveryDays] };

export default function Designs() {
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { data, failed, loading, reload } = useLoad(getDesigns);
  const [filter, setFilter] = useState(EMPTY);
  const [sheet, setSheet] = useState(false);
  const search = useRef(null);
  const change = (changes) => setFilter((f) => ({ ...f, ...changes }));

  // Other screens open this one with a choice already made, for example a category
  useEffect(() => {
    if (!params.t) return;
    setFilter({ ...EMPTY, category: CATEGORIES.includes(params.category) ? params.category : "", shop: params.shop || "" });
    if (params.focus) { const t = setTimeout(() => search.current?.focus(), 300); return () => clearTimeout(t); }
  }, [params.t]);

  const found = useMemo(() => {
    const words = filter.q.toLowerCase().split(/\s+/).filter(Boolean);
    return (data || []).filter((d) => {
      const text = `${d.title} ${d.category} ${d.shopName}`.toLowerCase();
      return words.every((w) => text.includes(w)) && (!filter.category || d.category === filter.category) && (!filter.shop || d.shopId === filter.shop)
        && (!filter.min || d.basePrice >= Number(filter.min)) && (!filter.max || d.basePrice <= Number(filter.max)) && (!filter.days || d.deliveryDays <= Number(filter.days));
    }).sort(SORTS[filter.sort][1]);
  }, [data, filter]);
  // HCI: user control - each choice can be removed on its own
  const active = [["category", filter.category], ["shop", data?.find((d) => d.shopId === filter.shop)?.shopName || "One shop"], ["min", `From ${rupees(filter.min)}`],
    ["max", `Up to ${rupees(filter.max)}`], ["days", `${filter.days} days or less`]].filter(([k]) => filter[k]);
  const card = (Math.min(width, 640) - 16 * 2 - 14) / 2;

  return (
    <View style={{ flex: 1, backgroundColor: colors.white, paddingTop: insets.top }}>
      <View style={{ width: "100%", maxWidth: 640, alignSelf: "center", paddingHorizontal: 16, paddingTop: 12 }}>
        <Txt kind="h1" style={{ marginBottom: 8 }}>Designs</Txt>
        <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-end" }}>
          <Field inputRef={search} label="Search" style={{ flex: 1, marginBottom: 10 }} value={filter.q} onChangeText={(q) => change({ q })} returnKeyType="search" autoCorrect={false} maxLength={50} />
          <Button outline icon="sliders" title="Filter" onPress={() => setSheet(true)} style={{ marginBottom: 11 }} /></View>
        {active.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingVertical: 4, alignItems: "center" }}>
          {active.map(([k, text]) => <Chip key={k} on remove title={text} onPress={() => change({ [k]: "" })} />)}
          {active.length > 1 ? <LinkText title="Clear all" onPress={() => setFilter({ ...EMPTY, sort: filter.sort })} /> : null}</ScrollView> : null}
      </View>
      <FlatList data={found} keyExtractor={(d) => d.id} numColumns={2} keyboardShouldPersistTaps="handled" style={{ flex: 1 }}
        columnWrapperStyle={{ gap: 14 }} contentContainerStyle={{ width: "100%", maxWidth: 640, alignSelf: "center", padding: 16, paddingTop: 4, gap: 24 }}
        renderItem={({ item }) => <DesignCard design={item} width={card} />}
        refreshing={loading && !!data} onRefresh={reload}
        ListHeaderComponent={data ? <Txt kind="small" color={colors.muted} role="status">{plural(found.length, "design")}</Txt> : null}
        ListEmptyComponent={failed ? <ErrorBox text="We could not load the designs. Check your internet connection." onRetry={reload} /> : !data ? <Loading rows={2} height={260} />
          : data.length ? <StateBox text="No designs match your choices." action="Clear filters" outline onPress={() => setFilter(EMPTY)} /> : <StateBox text="No designs yet. Tailor shops will add them soon." />} />
      <Filters open={sheet} onClose={() => setSheet(false)} filter={filter} change={change} count={found.length} clear={() => setFilter({ ...EMPTY, q: filter.q })} />
    </View>
  );
}

function Filters({ open, onClose, filter, change, count, clear }) {
  const insets = useSafeAreaInsets();
  const wrong = filter.min && filter.max && Number(filter.min) > Number(filter.max);
  const digits = (text) => text.replace(/\D/g, "").slice(0, 6);
  const chips = (key, items) => <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{items.map(([v, title]) => <Chip key={v} title={title} on={filter[key] === v} onPress={() => change({ [key]: v })} />)}</View>;
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(43,43,43,0.55)" }}>
        <Pressable accessibilityLabel="Close filters" style={{ flex: 1, minHeight: 60 }} onPress={onClose} />
        <View accessibilityViewIsModal style={{ maxHeight: "85%", backgroundColor: colors.white, borderTopLeftRadius: 12, borderTopRightRadius: 12, width: "100%", maxWidth: 640, alignSelf: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "center", paddingLeft: 16, paddingRight: 4, paddingTop: 8 }}><Txt kind="h2" style={{ flex: 1 }}>Filter designs</Txt><IconButton name="x" label="Close" onPress={onClose} /></View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16 }}>
            <Group title="Type">{chips("category", [["", "All"], ...CATEGORIES.map((c) => [c, c])])}</Group>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <Field style={{ flex: 1 }} label="Price from" keyboardType="number-pad" inputMode="numeric" value={filter.min} onChangeText={(t) => change({ min: digits(t) })} />
              <Field style={{ flex: 1 }} label="Price up to" keyboardType="number-pad" inputMode="numeric" value={filter.max} onChangeText={(t) => change({ max: digits(t) })} error={wrong ? "This should be more than the first price." : ""} /></View>
            <Group title="Ready in">{chips("days", [["", "Any time"], ["7", "7 days or less"], ["14", "14 days or less"]])}</Group>
            <Group title="Sort by">{chips("sort", Object.entries(SORTS).map(([k, [title]]) => [k, title]))}</Group></ScrollView>
          <View style={{ flexDirection: "row", gap: 12, padding: 16, paddingBottom: 16 + insets.bottom, borderTopWidth: 1, borderColor: colors.line }}>
            <Button outline title="Clear" onPress={clear} style={{ flex: 1 }} /><Button title={`Show ${plural(count, "design")}`} onPress={onClose} style={{ flex: 2 }} /></View>
        </View></View>
    </Modal>
  );
}
