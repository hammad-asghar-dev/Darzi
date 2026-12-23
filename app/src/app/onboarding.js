// 2. Three slides, shown only the first time. HCI: user control - Skip is always there.
import { useRef, useState } from "react";
import { FlatList, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, LinkText, Photo, Txt } from "../components/Base";
import { useSettings } from "../lib/settings";
import { colors } from "../theme";

const SLIDES = [
  { title: "Choose a design you like", text: "See clothes from tailors near you, with prices.", image: "https://images.unsplash.com/photo-1701252072712-e939599623f2", alt: "A woman in a yellow shalwar kameez" },
  { title: "Save your measurements", text: "Measure once with simple drawings. Use the same sizes for every order.", image: "https://images.unsplash.com/photo-1796323564700-755cbc6f1c5e", alt: "A yellow measuring tape on white fabric" },
  { title: "See when your order is ready", text: "The tailor updates your order and you see it here.", image: "https://images.unsplash.com/photo-1734418053756-aad1c16d3558", alt: "A man wearing a new white shalwar kameez" }
];

export default function Onboarding() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { change } = useSettings();
  const [page, setPage] = useState(0);
  const list = useRef(null);
  const finish = () => { change({ seenSlides: true }); router.replace("/login"); };
  const next = () => {
    if (page === 2) return finish();
    list.current?.scrollToIndex({ index: page + 1, animated: true });
    setPage(page + 1);
  };
  return (
    <View style={{ flex: 1, backgroundColor: colors.white, paddingTop: insets.top, paddingBottom: insets.bottom + 16 }}>
      <View style={{ alignItems: "flex-end", paddingHorizontal: 16 }}><LinkText title="Skip" onPress={finish} /></View>
      <FlatList ref={list} data={SLIDES} horizontal pagingEnabled showsHorizontalScrollIndicator={false} keyExtractor={(s) => s.title} style={{ flex: 1 }}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item, index }) => (
          <View aria-hidden={index !== page} style={{ width, paddingHorizontal: 16 }}>
            <Photo url={item.image} width={900} alt={item.alt} style={{ width: "100%", height: Math.max(220, height * 0.5) }} position="center" />
            <Txt kind="h1" style={{ marginTop: 24 }}>{item.title}</Txt>
            <Txt style={{ marginTop: 8 }}>{item.text}</Txt></View>)} />
      <View style={{ paddingHorizontal: 16, gap: 20 }}>
        <View accessible accessibilityLabel={`Slide ${page + 1} of 3`} style={{ flexDirection: "row", gap: 8, justifyContent: "center" }}>
          {SLIDES.map((s, i) => <View key={s.title} style={{ width: i === page ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: i === page ? colors.maroon : colors.fieldLine }} />)}</View>
        <Button title={page === 2 ? "Get started" : "Next"} onPress={next} /></View>
    </View>
  );
}
