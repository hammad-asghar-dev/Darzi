// Small text helpers, the same as on the website
import { EXTRA_PRICES, OPTION_GROUPS } from "./config";

export const rupees = (amount) => "Rs " + String(Math.round(amount)).replace(/\B(?=(\d{3})+$)/g, ",");
export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
export const firstName = (name) => name.trim().split(" ")[0];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// "5 Jan 2027", or "5 Jan 2027, 3:05 PM". Takes a database time, a Date or "2027-01-05".
export function dateText(value, withTime = false) {
  if (!value) return "";
  const d = value.toDate ? value.toDate() : value instanceof Date ? value : new Date(value + "T00:00:00");
  const day = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  return withTime ? `${day}, ${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${d.getHours() < 12 ? "AM" : "PM"}` : day;
}
// "2027-01-05" in the phone's own time zone
export const dayKey = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
export const dayFromNow = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return d; };

// Only https photos. Unsplash photos are asked for in the size we need, so they load fast.
export function photoUrl(url, width) {
  if (!/^https:\/\//.test(url || "")) return null;
  if (!url.startsWith("https://images.unsplash.com/")) return url;
  return `${url.split("?")[0]}?auto=format&fit=crop&q=70&w=${width}`;
}
export const callLink = (phone) => "tel:" + phone.replace(/[^\d+]/g, "");

// "forShop" is for the tailor, who reads about the customer
export const optionRows = (options, forShop) => [
  ["Fabric", options.fabricSource === "tailor" ? "Tailor provides" + (options.fabric ? ` (${options.fabric})` : "") : forShop ? "Customer brings it" : "I will provide"],
  ...OPTION_GROUPS.map((g) => [g.label, options[g.key]]),
  ["Stitching", options.stitching === "premium" ? "Premium" : "Standard"],
  ...(options.notes ? [["Notes", options.notes]] : [])
];
export const priceRows = (price, options) => [
  ["Stitching", rupees(price.base)],
  ...(options.fabricSource === "tailor" ? [["Fabric from tailor", rupees(EXTRA_PRICES.tailorFabric)]] : []),
  ...(options.stitching === "premium" ? [["Premium stitching", rupees(EXTRA_PRICES.premiumStitching)]] : []),
  ...(price.delivery ? [["Home delivery", rupees(price.delivery)]] : [])
];
