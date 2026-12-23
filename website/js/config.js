// Fixed facts used by many pages. The prices and limits are also checked in
// firestore.rules, so change them in both places.
export const PLANS = {
  free:  { name: "Free",  price: 0,    orders: 20,       designs: 6 },
  basic: { name: "Basic", price: 1499, orders: 100,      designs: 30 },
  pro:   { name: "Pro",   price: 3499, orders: Infinity, designs: Infinity }
};
export const EXTRA_PRICES = { tailorFabric: 2500, premiumStitching: 1500, homeDelivery: 200 };
export const CATEGORIES = ["Men", "Women", "Bridal", "Kids", "Waistcoat"];
export const CITIES = ["Islamabad", "Rawalpindi", "Lahore", "Karachi", "Peshawar", "Faisalabad", "Multan"];
export const STATUSES = ["Received", "Cutting", "Stitching", "Ready", "Delivered"];

// Usual sizes in inches. HCI: error prevention - values outside the range are questioned.
export const MEASUREMENT_FIELDS = [
  { key: "neck",          label: "Neck",           image: "neck",           help: "Around the base of the neck",                  adult: [12, 20], kids: [8, 14] },
  { key: "chest",         label: "Chest",          image: "chest",          help: "Around the fullest part of the chest",         adult: [28, 60], kids: [18, 34] },
  { key: "waist",         label: "Waist",          image: "waist",          help: "Around the natural waistline",                 adult: [22, 56], kids: [17, 32] },
  { key: "hips",          label: "Hips",           image: "hips",           help: "Around the widest part of the hips",           adult: [28, 60], kids: [18, 36] },
  { key: "shoulder",      label: "Shoulder",       image: "shoulder",       help: "Shoulder tip to shoulder tip across the back", adult: [13, 24], kids: [8, 16] },
  { key: "sleeve",        label: "Sleeve",         image: "sleeve",         help: "Shoulder tip to wrist",                        adult: [18, 30], kids: [9, 24] },
  { key: "shirtLength",   label: "Shirt length",   image: "shirt-length",   help: "Base of the neck to where the shirt should end", adult: [24, 48], kids: [14, 38] },
  { key: "trouserLength", label: "Trouser length", image: "trouser-length", help: "Waist to ankle",                               adult: [30, 46], kids: [14, 38] },
  { key: "inseam",        label: "Inseam",         image: "inseam",         help: "Crotch to ankle",                              adult: [24, 36], kids: [8, 30] }
];

// Choices on the customize page. HCI: Hick's law - only a few options in each group.
export const OPTION_GROUPS = [
  { key: "collar",  label: "Collar",  choices: ["Band", "Classic", "Sherwani"] },
  { key: "cuffs",   label: "Cuffs",   choices: ["Plain", "Button", "Kurta style"] },
  { key: "pockets", label: "Pockets", choices: ["None", "Side", "Front"] }
];
export const sizeTypeFor = (design) => design.category === "Kids" ? "kids" : "adult";
export const shopIsFull = (shop) => ordersUsed(shop) >= PLANS[shop.plan].orders;

// Price of an order. Same sum as validPrice() in firestore.rules.
export function orderPrice(basePrice, options, deliveryMethod) {
  const extras = (options.fabricSource === "tailor" ? EXTRA_PRICES.tailorFabric : 0)
               + (options.stitching === "premium" ? EXTRA_PRICES.premiumStitching : 0);
  const delivery = deliveryMethod === "delivery" ? EXTRA_PRICES.homeDelivery : 0;
  return { base: basePrice, extras, delivery, total: basePrice + extras + delivery };
}

// "2027-01" in UTC, the same clock the security rules use
export function monthKey(date = new Date()) { return date.toISOString().slice(0, 7); }
export function ordersUsed(shop) { return shop.monthKey === monthKey() ? shop.ordersThisMonth : 0; }
