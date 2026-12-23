// All tailor shops, with search, filters and sorting. Pro shops come first, as promised in the Pro plan.
import { getShops } from "../db.js";
import { CATEGORIES, CITIES } from "../config.js";
import { setupPage, shopRow, rowSkeletons, errorBox, plural } from "../ui.js";

setupPage();
const $ = (id) => document.getElementById(id);
let shops = null;
const addOptions = (select, items) => items.forEach((x) => select.add(new Option(x, x)));
addOptions($("city"), CITIES);
addOptions($("specialty"), CATEGORIES);

const params = new URLSearchParams(location.search);
for (const k of ["q", "city", "specialty", "sort"]) {
  if (params.get(k)) $(k).value = params.get(k);
  if (k !== "q" && $(k).selectedIndex < 0) $(k).selectedIndex = 0;     // unknown value in the address
}

function show() {
  const used = new URLSearchParams(["q", "city", "specialty", "sort"].map((k) => [k, $(k).value.trim()]).filter(([k, v]) => v && v !== "rating"));
  history.replaceState(null, "", "tailors.html" + (used.size ? "?" + used : ""));
  if (!shops) return;
  const q = $("q").value.trim().toLowerCase();
  const found = shops.filter((s) => s.name.toLowerCase().includes(q)
    && (!$("city").value || s.city === $("city").value)
    && (!$("specialty").value || s.specialties.includes($("specialty").value)))
    .sort((a, b) => (b.plan === "pro") - (a.plan === "pro")
      || ($("sort").value === "price" ? a.priceFrom - b.priceFrom : b.rating - a.rating));
  $("count").textContent = plural(found.length, "tailor");
  $("results").innerHTML = found.length
    ? `<ul class="shop-list">${found.map(shopRow).join("")}</ul>`
    : `<div class="state"><p>${shops.length ? "No tailors match your choices." : "No tailor shops yet."}</p>${shops.length ? `<button type="button" class="btn btn-outline" id="clear">Clear filters</button>` : ""}</div>`;
  $("clear")?.addEventListener("click", () => { $("filter-form").reset(); show(); $("q").focus(); });
}
$("filter-form").addEventListener("input", show);
$("filter-form").addEventListener("submit", (e) => e.preventDefault());

async function load() {
  $("count").textContent = "Loading tailors";
  $("results").innerHTML = rowSkeletons(5);
  try { shops = await getShops(); show(); }
  catch { $("count").textContent = ""; errorBox($("results"), "We could not load the tailors. Check your internet connection.", load); }
}
load();
