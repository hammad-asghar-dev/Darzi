// 4. Home: current orders, ways to find a design, and good tailors
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Chip, Icon, Initial, Txt } from "../../components/Base";
import { DesignCard, OrderCard, ShopRow } from "../../components/Cards";
import { ErrorBox, Loading, Screen, Section, StateBox } from "../../components/Screen";
import { CATEGORIES } from "../../lib/config";
import { getDesigns, getShops } from "../../lib/db";
import { firstName } from "../../lib/format";
import { isActive, useOrders } from "../../lib/orders";
import { useSession } from "../../lib/session";
import { useLoad } from "../../lib/useLoad";
import { colors, radius, TOUCH } from "../../theme";

export default function Home() {
  const { profile } = useSession();
  const { orders, failed, retry } = useOrders();
  const designs = useLoad(getDesigns), shops = useLoad(getShops);
  const [pulling, setPulling] = useState(false);
  const active = orders?.filter(isActive);
  const refresh = async () => { setPulling(true); if (failed) retry(); await Promise.all([designs.reload(), shops.reload()]); setPulling(false); };
  const openDesigns = (params) => router.navigate({ pathname: "/designs", params: { ...params, t: Date.now() } });

  return (
    <Screen tab refreshing={pulling} onRefresh={refresh}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <Txt kind="h1" style={{ flex: 1, fontSize: 24, lineHeight: 32 }}>Assalam-o-Alaikum, {firstName(profile.name)}</Txt>
        <Pressable accessibilityRole="button" accessibilityLabel="Your profile" onPress={() => router.navigate("/profile")}><Initial name={profile.name} /></Pressable></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Search designs" onPress={() => openDesigns({ focus: "1" })}
        style={{ flexDirection: "row", gap: 10, alignItems: "center", minHeight: TOUCH, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.fieldLine, borderRadius: radius }}>
        <Icon name="search" size={20} color={colors.muted} /><Txt color={colors.muted}>Search designs</Txt></Pressable>

      {/* HCI: recognition rather than recall - current orders come first, and update live */}
      <Section title="Your active orders" link={orders?.length ? "All orders" : null} onLink={() => router.navigate("/orders")}>
        {failed ? <ErrorBox text="We could not load your orders." onRetry={retry} /> : !orders ? <Loading rows={1} />
          : active.length ? active.slice(0, 2).map((o) => <OrderCard key={o.id} order={o} bar />)
            : <StateBox text="No active orders yet. Find your next outfit." action="Browse designs" onPress={() => openDesigns({})} />}</Section>
      <Section title="What do you want stitched?">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 4 }}>
          {CATEGORIES.map((c) => <Chip key={c} role="button" title={c} onPress={() => openDesigns({ category: c })} />)}</ScrollView></Section>
      <Section title="Popular designs" link="See all" onLink={() => openDesigns({})}>
        {designs.failed && !designs.data ? <ErrorBox text="We could not load the designs." onRetry={designs.reload} /> : !designs.data ? <Loading rows={1} height={260} />
          : <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 14, paddingHorizontal: 16 }}>
            {[...designs.data].sort((a, b) => b.popularity - a.popularity).slice(0, 6).map((d) => <DesignCard key={d.id} design={d} width={172} />)}</ScrollView>}</Section>
      <Section title="Top tailors">
        {shops.failed && !shops.data ? <ErrorBox text="We could not load the tailors." onRetry={shops.reload} /> : !shops.data ? <Loading />
          : [...shops.data].sort((a, b) => b.rating - a.rating).slice(0, 4).map((s) => <ShopRow key={s.id} shop={s} />)}</Section>
    </Screen>
  );
}
