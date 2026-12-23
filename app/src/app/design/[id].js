// 6. One design, with "Start order" always in reach at the bottom. HCI: Fitts's law
import { useState } from "react";
import { FlatList, View, useWindowDimensions } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Photo, Txt } from "../../components/Base";
import { ShopRow } from "../../components/Cards";
import { ErrorBox, Loading, Screen, Section, StateBox } from "../../components/Screen";
import { shopIsFull } from "../../lib/config";
import { getDesign, getShop } from "../../lib/db";
import { plural, rupees } from "../../lib/format";
import { useOrderDraft } from "../../lib/orderDraft";
import { useLoad } from "../../lib/useLoad";
import { colors } from "../../theme";

export default function Design() {
  const { id } = useLocalSearchParams();
  const { startDraft } = useOrderDraft();
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const { data, failed, reload } = useLoad(async () => {
    const design = await getDesign(id);
    return design ? { design, shop: await getShop(design.shopId) } : null;
  }, id);
  if (failed) return <Screen back title="Design"><ErrorBox text="We could not load this design. Check your internet connection." onRetry={reload} /></Screen>;
  if (data === undefined) return <Screen back title="Design"><Loading rows={2} height={280} /></Screen>;
  if (!data) return <Screen back title="Design not found"><StateBox text="The shop may have removed this design." action="See other designs" onPress={() => router.navigate("/designs")} /></Screen>;

  const { design: d, shop } = data;
  const closed = !shop || shopIsFull(shop);
  const size = Math.min(width, 640);
  const start = () => { startDraft(d); router.push("/order/measurements"); };
  return (
    <Screen back title={d.title} padded={false}
      bar={closed ? <Txt>{shop ? "This tailor is not taking more orders this month. Please choose another tailor." : "This shop is no longer on Darzi."}</Txt>
        : <Button title={`Start order, from ${rupees(d.basePrice)}`} onPress={start} />}>
      <FlatList horizontal pagingEnabled data={d.images} keyExtractor={(x) => x} showsHorizontalScrollIndicator={false}
        onScroll={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / size))} scrollEventThrottle={64}
        renderItem={({ item, index }) => <Photo url={item} width={900} alt={`${d.title}, photo ${index + 1} of ${d.images.length}`} style={{ width: size, height: size * 1.15, borderRadius: 0 }} />} />
      <View style={{ padding: 16 }}>
        {d.images.length > 1 ? <Txt kind="small" color={colors.muted} style={{ marginBottom: 8 }}>Photo {page + 1} of {d.images.length}. Swipe to see more.</Txt> : null}
        <Txt kind="h2">{rupees(d.basePrice)}</Txt>
        <Txt color={colors.muted}>Stitching price. {d.category}, ready in about {plural(d.deliveryDays, "day")}.</Txt>
        <Txt style={{ marginTop: 12 }}>{d.description}</Txt>
        {d.included?.length ? <Section title="What you get">{d.included.map((x) => <Txt key={x}>•  {x}</Txt>)}</Section> : null}
        <Section title="Fabrics"><Txt>{d.fabricOptions?.length ? `You can bring your own fabric, or the tailor can provide: ${d.fabricOptions.join(", ")}.` : "You can bring your own fabric, or ask the tailor to provide it."}</Txt></Section>
        {shop ? <Section title="Tailor"><ShopRow shop={shop} /></Section> : null}</View>
    </Screen>
  );
}
