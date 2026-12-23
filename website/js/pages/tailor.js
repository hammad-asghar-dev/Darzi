// One tailor shop: about, opening hours, designs and reviews
import { getShop, getShopDesigns } from "../db.js";
import { shopIsFull } from "../config.js";
import { setupPage, designCard, stateBox, errorBox, factList, icon, photo, esc, rupees } from "../ui.js";

setupPage();
const content = document.getElementById("content");
const id = new URLSearchParams(location.search).get("id");
const missing = () => {
  document.title = "Tailor not found | Darzi";
  content.innerHTML = `<h1>Tailor not found</h1><div class="block">${stateBox("This shop may have left Darzi.", { href: "tailors.html", text: "See all tailors" })}</div>`;
};

async function load() {
  if (!id || id.includes("/")) return missing();
  try {
    const [shop, designs] = await Promise.all([getShop(id), getShopDesigns(id)]);
    if (!shop) return missing();
    show(shop, designs.sort((a, b) => b.popularity - a.popularity));
  } catch { errorBox(content, "We could not load this tailor. Check your internet connection.", () => location.reload()); }
}
const stars = (n) => `<span class="rating" role="img" aria-label="${n} out of 5 stars">${icon("star", 16).repeat(n)}</span>`;

function show(s, designs) {
  document.title = `${s.name} | Darzi`;
  const cover = photo(s.coverUrl, 1400);
  const logo = photo(s.logoUrl, 160);
  const reviews = s.sampleReviews || [];
  content.innerHTML = `
    ${cover ? `<img class="cover" src="${esc(cover)}" alt="">` : ""}
    <div class="shop-head"><span class="shop-logo large">${logo ? `<img src="${esc(logo)}" alt="">` : esc(s.name[0])}</span>
      <div><h1>${esc(s.name)}${s.plan === "pro" ? ' <span class="badge">Featured</span>' : ""}</h1>
        <p class="muted">${esc(s.city)}${s.reviewCount ? `, <span class="rating">${icon("star", 16)}${Number(s.rating).toFixed(1)} out of 5</span>` : ", new shop"}</p></div>
      ${designs.length && !shopIsFull(s) ? `<a class="btn" href="designs.html?shop=${encodeURIComponent(s.id)}">Order from this tailor</a>` : ""}</div>
    ${shopIsFull(s) ? `<p class="notice">This tailor is not taking more orders this month. You can still look at the designs.</p>` : ""}
    <div class="split block"><section><h2 class="sub">About the shop</h2><p>${esc(s.about) || "This shop has not added a description yet."}</p></section>
      <section aria-label="Shop details">${factList([["Stitches", s.specialties.join(", ")], ["Price from", rupees(s.priceFrom)], ["Open", s.openingHours || "Ask the shop"], ["Address", `${s.address}, ${s.city}`], ["Phone", s.phone]])}</section></div>
    <section class="block" aria-labelledby="h-designs"><h2 id="h-designs">Designs by ${esc(s.name)}</h2>
      ${designs.length ? `<div class="design-grid four">${designs.map(designCard).join("")}</div>` : stateBox("This shop has not added designs yet.", { href: "designs.html", text: "See other designs" })}</section>
    ${reviews.length ? `<section class="block narrow-text" aria-labelledby="h-reviews"><h2 id="h-reviews">Sample reviews</h2>
      <p class="muted">These are examples for our student project, not real customers.</p>
      <ul class="reviews">${reviews.map((r) => `<li><p><strong>${esc(r.name)}</strong> ${stars(Number(r.stars))}</p><p>${esc(r.text)}</p></li>`).join("")}</ul></section>` : ""}`;
}
load();
