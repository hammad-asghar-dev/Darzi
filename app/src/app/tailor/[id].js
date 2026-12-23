// 7. One tailor shop
import { View, useWindowDimensions } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Initial, Photo, StatusIcon, Txt } from "../../components/Base";
import { DesignCard, Facts, Featured, Rating } from "../../components/Cards";
import { ErrorBox, Loading, Screen, Section, StateBox } from "../../components/Screen";
import { shopIsFull } from "../../lib/config";
import { callShop } from "../../lib/callShop";
import { getShop, getShopDesigns } from "../../lib/db";
import { photoUrl, rupees } from "../../lib/format";
import { useLoad } from "../../lib/useLoad";
import { colors } from "../../theme";

export default function Tailor() {
  const { id } = useLocalSearchParams();
  const { width } = useWindowDimensions();
  const { data, failed, reload } = useLoad(async () => {
    const [shop, designs] = await Promise.all([getShop(id), getShopDesigns(id)]);
    return shop ? { shop, designs: designs.sort((a, b) => b.popularity - a.popularity) } : null;
  }, id);
  if (failed) return <Screen back title="Tailor"><ErrorBox text="We could not load this tailor. Check your internet connection." onRetry={reload} /></Screen>;
  if (data === undefined) return <Screen back title="Tailor"><Loading rows={3} height={160} /></Screen>;
  if (!data) return <Screen back title="Tailor not found"><StateBox text="This shop may have left Darzi." action="See designs" onPress={() => router.navigate("/designs")} /></Screen>;

  const { shop: s, designs } = data;
  const card = (Math.min(width, 640) - 16 * 2 - 14) / 2;
  return (
    <Screen back title={s.name}>
      {photoUrl(s.coverUrl, 900) ? <Photo url={s.coverUrl} width={900} position="center" style={{ width: "100%", height: 180, marginBottom: 16 }} /> : null}
      <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}><Initial name={s.name} size={64} />
        <View style={{ flex: 1, gap: 2 }}><Txt kind="h2">{s.name}</Txt><View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}><Txt color={colors.muted}>{s.city}</Txt><Rating shop={s} /></View>{s.plan === "pro" ? <Featured /> : null}</View></View>
      {shopIsFull(s) ? <Txt style={{ marginTop: 16 }}>This tailor is not taking more orders this month. You can still look at the designs.</Txt> : null}
      <Button outline icon="phone" title="Call shop" onPress={() => callShop(s.phone)} style={{ marginTop: 16 }} />
      <Section title="About the shop"><Txt style={{ marginBottom: 8 }}>{s.about || "This shop has not added a description yet."}</Txt>
        <Facts rows={[["Stitches", s.specialties.join(", ")], ["Price from", rupees(s.priceFrom)], ["Open", s.openingHours || "Ask the shop"], ["Address", `${s.address}, ${s.city}`], ["Phone", s.phone]]} /></Section>
      <Section title="Designs">{designs.length ? <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 14, rowGap: 24, marginTop: 6 }}>{designs.map((d) => <DesignCard key={d.id} design={d} width={card} />)}</View>
        : <StateBox text="This shop has not added designs yet." />}</Section>
      {s.sampleReviews?.length ? <Section title="Sample reviews"><Txt kind="small" color={colors.muted}>These are examples for our student project, not real customers.</Txt>
        {s.sampleReviews.map((r) => <View key={r.name} style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: colors.line }}>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}><Txt kind="strong">{r.name}</Txt>
            <View accessible accessibilityLabel={`${r.stars} out of 5 stars`} style={{ flexDirection: "row" }}>{Array.from({ length: Number(r.stars) }, (_, i) => <StatusIcon key={i} name="star" size={16} color={colors.gold} fill={colors.gold} />)}</View></View>
          <Txt>{r.text}</Txt></View>)}</Section> : null}
    </Screen>
  );
}
