// Customer home: active orders, ways to find a design, and saved measurements
import { getPopularDesigns, getShops, getMeasurementProfiles, listenToCustomerOrders } from "../db.js";
import { CATEGORIES } from "../config.js";
import { openPage, designCard, designSkeletons, shopRow, rowSkeletons, orderRow, isActive, stateBox, errorBox, esc, plural } from "../ui.js";

openPage("customer", ({ profile }, content) => {
  content.innerHTML = `<h1>Assalam-o-Alaikum, ${esc(profile.name.split(" ")[0])}</h1>
    <section class="block" aria-labelledby="h-orders"><div class="section-head"><h2 id="h-orders">Your active orders</h2><a href="orders.html">All orders</a></div><div id="orders">${rowSkeletons(1)}</div></section>
    <section class="block" aria-labelledby="h-types"><h2 id="h-types">What do you want stitched?</h2>
      <ul class="type-links">${CATEGORIES.map((c) => `<li><a href="designs.html?category=${c}">${c}</a></li>`).join("")}</ul></section>
    <section class="block" aria-labelledby="h-popular"><div class="section-head"><h2 id="h-popular">Popular designs</h2><a href="designs.html">See all designs</a></div><div id="designs"></div></section>
    <div class="block split"><section aria-labelledby="h-tailors"><div class="section-head"><h2 id="h-tailors">Top tailors</h2><a href="tailors.html">See all tailors</a></div><div id="shops"></div></section>
      <section aria-labelledby="h-sizes"><div class="section-head"><h2 id="h-sizes">Your saved measurements</h2></div><div id="sizes">${rowSkeletons(1)}</div></section></div>`;
  const $ = (id) => document.getElementById(id);

  // HCI: recognition rather than recall - current orders are on the first page, and update live
  const loadOrders = () => listenToCustomerOrders(profile.id, (orders) => {
    const active = orders.filter(isActive);
    $("orders").innerHTML = active.length
      ? `<ul class="order-list">${active.slice(0, 3).map(orderRow).join("")}</ul>`
      : stateBox("No active orders yet. Find your next outfit.", { href: "designs.html", text: "Browse designs" });
  }, () => errorBox($("orders"), "We could not load your orders.", loadOrders));

  const load = async (id, placeholder, get, show, problem) => {
    $(id).innerHTML = placeholder;
    try { $(id).innerHTML = show(await get()); }
    catch { errorBox($(id), problem, () => load(id, placeholder, get, show, problem)); }
  };
  loadOrders();
  load("designs", `<div class="design-grid four">${designSkeletons(4)}</div>`, () => getPopularDesigns(4),
    (list) => list.length ? `<div class="design-grid four">${list.map(designCard).join("")}</div>` : stateBox("No designs yet. Tailor shops will add them soon."),
    "We could not load the designs.");
  load("shops", rowSkeletons(3), getShops,
    (list) => list.length ? `<ul class="shop-list">${list.sort((a, b) => b.rating - a.rating).slice(0, 3).map(shopRow).join("")}</ul>` : stateBox("No tailors yet."),
    "We could not load the tailors.");
  load("sizes", rowSkeletons(1), () => getMeasurementProfiles(profile.id),
    (list) => list.length
      ? `<p>${plural(list.length, "saved profile")}: ${esc(list.map((p) => p.label).join(", "))}.</p><p style="margin-top: 16px"><a class="btn btn-outline" href="measurements.html">See or change</a></p>`
      : `<p>Save your measurements once and use them for every order.</p><p style="margin-top: 16px"><a class="btn btn-outline" href="measurements.html">Add measurements</a></p>`,
    "We could not load your measurements.");
});
