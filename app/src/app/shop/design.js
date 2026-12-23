// Add a design, or change one when the address has an id
import { useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Chip, Field, Group, Photo } from "../../components/Base";
import { toast } from "../../components/Messages";
import { Screen, StateBox, goBack } from "../../components/Screen";
import { FixList, ShopWaiting } from "../../components/ShopParts";
import { CATEGORIES } from "../../lib/config";
import { addDesign, updateDesign } from "../../lib/db";
import { NO_PHOTO, atLeast, checkPrice, numberBetween, photoOpens, useCarefulBack, useForm } from "../../lib/forms";
import { useShop } from "../../lib/shop";

const NAMES = { title: "Name", price: "Price", days: "Days", image: "Photo", description: "About", included: "What the customer gets" };
const listFrom = (text) => text.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8);

export default function DesignPage() {
  const { id } = useLocalSearchParams();
  const { designs, ready } = useShop();
  if (!ready || !designs) return <ShopWaiting title="Design" back />;
  const design = designs.find((d) => d.id === id);
  if (id && !design) return <Screen back title="Design not found"><StateBox text="It may have been deleted." action="My designs" onPress={() => router.navigate("/shop/designs")} /></Screen>;
  return <DesignForm design={design} />;
}

function DesignForm({ design: d }) {
  const { shop, loadDesigns } = useShop();
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(d?.images?.[0] || "");
  const old = d?.images?.[0] || "";
  const form = useForm({ title: d?.title || "", category: d?.category || shop.specialties[0] || CATEGORIES[0], price: String(d?.basePrice || ""), days: String(d?.deliveryDays || ""), image: old,
    description: d?.description || "", fabrics: d?.fabricOptions?.join(", ") || "", included: d?.included?.join(", ") || "" }, {
    title: atLeast(3, "Enter a name for the design."), price: checkPrice, days: numberBetween(1, 120, "Enter 1 to 120 days."),
    image: (v) => /^https:\/\/\S+$/.test(v.trim()) ? "" : "Paste a link that starts with https://",
    description: atLeast(10, "Write one or two sentences about the design."), included: atLeast(3, "Write at least one thing, for example Kurta.")
  });
  const { values: v, field } = form;
  const leave = useCarefulBack(form.changed, busy);

  // HCI: feedback - the photo shows as soon as the link is right
  async function checkPhoto() {
    const url = v.image.trim();
    if (!url) return;
    const ok = await photoOpens(url);
    setPreview(ok ? url : "");
    if (!ok) form.setError("image", /^https:/.test(url) ? NO_PHOTO : "Paste a link that starts with https://");
  }
  async function submit() {
    if (!form.checkAll()) return;
    setBusy(true);
    const image = v.image.trim();
    if (image !== old && !await photoOpens(image)) { setBusy(false); return form.setError("image", NO_PHOTO); }
    const data = { title: v.title.trim(), category: v.category, basePrice: Number(v.price), deliveryDays: Number(v.days), images: [image, ...(image === old ? d.images.slice(1) : [])],
      description: v.description.trim(), fabricOptions: listFrom(v.fabrics), included: listFrom(v.included) };
    try {
      if (d) await updateDesign(d.id, data); else await addDesign(shop, data);
      await loadDesigns();
      goBack();
      toast(d ? "Design saved" : "Design added. Customers can see it now.");
    } catch (error) {
      setBusy(false);
      toast(error.message === "design-limit" ? "You have reached the design limit of your plan." : "The design was not saved. Check your internet and try again.", "error");
    }
  }
  return (
    <Screen back title={d ? "Change design" : "Add a design"} onBack={leave} bar={<View><FixList errors={form.errors} names={NAMES} /><Button title="Save design" busy={busy} busyText="Saving" onPress={submit} /></View>}>
      <Field label="Name" maxLength={60} help="For example Blue Cotton Kurta" {...field("title")} />
      <Group title="Type"><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{CATEGORIES.map((c) => <Chip key={c} title={c} on={v.category === c} onPress={() => form.set("category", c)} />)}</View></Group>
      <Field label="Price in rupees" keyboardType="number-pad" inputMode="numeric" maxLength={6} {...field("price")} />
      <Field label="Days to make it" keyboardType="number-pad" inputMode="numeric" maxLength={3} {...field("days")} />
      <Field label="Link to a photo" keyboardType="url" inputMode="url" autoCapitalize="none" autoCorrect={false} help="Use a clear photo that you are allowed to use. The link starts with https://" {...field("image")} onBlur={checkPhoto} />
      {preview ? <Photo url={preview} width={400} alt="Your photo" style={{ width: 144, height: 180, marginBottom: 18 }} /> : null}
      <Field label="About this design" multiline maxLength={400} {...field("description")} />
      <Field label="Fabrics you can provide (optional)" maxLength={150} help="Put a comma between them, for example Cotton, Lawn" {...field("fabrics")} />
      <Field label="What the customer gets" maxLength={200} help="For example Kameez, Shalwar" {...field("included")} />
    </Screen>
  );
}
