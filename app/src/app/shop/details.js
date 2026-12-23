// The shop's own details, which customers see on the shop page
import { useState } from "react";
import { View } from "react-native";
import { Button, Field } from "../../components/Base";
import { toast } from "../../components/Messages";
import { Screen, goBack } from "../../components/Screen";
import { FixList, ShopFields, ShopWaiting } from "../../components/ShopParts";
import { updateShop } from "../../lib/db";
import { NO_PHOTO, atLeast, checkPhone, checkPrice, checkTypes, cleanPhone, photoOpens, useCarefulBack, useForm } from "../../lib/forms";
import { useShop } from "../../lib/shop";

const NAMES = { name: "Shop name", address: "Shop address", phone: "Mobile number", price: "Lowest price", specialties: "What you stitch", cover: "Photo" };

export default function DetailsPage() {
  const { shop, ready } = useShop();
  return ready ? <DetailsForm shop={shop} /> : <ShopWaiting title="Shop details" back />;
}
function DetailsForm({ shop }) {
  const { loadDesigns } = useShop();
  const [busy, setBusy] = useState(false);
  const form = useForm({ name: shop.name, city: shop.city, address: shop.address, phone: shop.phone, price: String(shop.priceFrom), specialties: shop.specialties, about: shop.about || "", hours: shop.openingHours || "", cover: shop.coverUrl || "" }, {
    name: atLeast(3, "Enter the name of your shop."), address: atLeast(8, "Enter the shop number, market and area."), phone: checkPhone, price: checkPrice, specialties: checkTypes,
    cover: (v) => !v.trim() || /^https:\/\/\S+$/.test(v.trim()) ? "" : "Paste a link that starts with https://"
  });
  const { values: v, field } = form;
  const leave = useCarefulBack(form.changed, busy);
  async function submit() {
    if (!form.checkAll()) return;
    setBusy(true);
    const cover = v.cover.trim();
    if (cover && cover !== shop.coverUrl && !await photoOpens(cover)) { setBusy(false); return form.setError("cover", NO_PHOTO); }
    try {
      await updateShop(shop.id, { name: v.name.trim(), city: v.city, address: v.address.trim(), phone: cleanPhone(v.phone), priceFrom: Number(v.price), specialties: v.specialties,
        about: v.about.trim(), openingHours: v.hours.trim(), coverUrl: cover });
      loadDesigns();
      goBack();
      toast("Shop details saved");
    } catch { setBusy(false); toast("Your changes were not saved. Check your internet and try again.", "error"); }
  }
  return (
    <Screen back title="Shop details" onBack={leave} bar={<View><FixList errors={form.errors} names={NAMES} /><Button title="Save" busy={busy} busyText="Saving" onPress={submit} /></View>}>
      <ShopFields form={form} />
      <Field label="About the shop" multiline maxLength={400} help="Say what you do well. Two sentences are enough." {...field("about")} />
      <Field label="Opening hours" maxLength={80} help="For example Monday to Saturday, 11 am to 9 pm" {...field("hours")} />
      <Field label="Link to a photo of your shop (optional)" keyboardType="url" inputMode="url" autoCapitalize="none" autoCorrect={false} help="The link starts with https://" {...field("cover")} />
    </Screen>
  );
}
