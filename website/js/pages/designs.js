// Browse designs. All designs are loaded once; search, filters and sorting then happen instantly.
import { getDesigns } from "../db.js";
import { CATEGORIES } from "../config.js";
import { setupPage, designCard, designSkeletons, errorBox, setFieldError, icon, esc, rupees, plural } from "../ui.js";

setupPage();
const $ = (id) => document.getElementById(id);
let designs = null;

// The choices are kept in the page address, so Back, refresh and shared links keep them
const params = new URLSearchParams(location.search);
const filter = Object.fromEntries(["q", "category", "min", "max", "days", "sort", "shop"].map((k) => [k, params.get(k) || ""]));
if (!CATEGORIES.includes(filter.category)) filter.category = "";
if (!["low", "high", "fast"].includes(filter.sort)) filter.sort = "popular";
if (!["7", "14"].includes(filter.days)) filter.days = "";
for (const k of ["min", "max"]) if (!/^\d+$/.test(filter[k])) filter[k] = "";

if (window.matchMedia("(max-width: 900px)").matches) $("filters").open = false;
$("categories").innerHTML = ["", ...CATEGORIES].map((c) =>
  `<label class="chip"><input type="radio" name="category" value="${c}">${icon("check", 16)}${c || "All"}</label>`).join("");

function fillForm() {
  for (const k of ["q", "min", "max", "days", "sort"]) $(k).value = filter[k];
  document.querySelector(`[name=category][value="${filter.category}"]`).checked = true;
}
const SORTS = {
  popular: (a, b) => b.popularity - a.popularity,
  low: (a, b) => a.basePrice - b.basePrice,
  high: (a, b) => b.basePrice - a.basePrice,
  fast: (a, b) => a.deliveryDays - b.deliveryDays
};

function show() {
  const used = new URLSearchParams(Object.entries(filter).filter(([k, v]) => v && !(k === "sort" && v === "popular")));
  history.replaceState(null, "", "designs.html" + (used.size ? "?" + used : ""));
  const wrongPrice = filter.min && filter.max && Number(filter.min) > Number(filter.max);
  setFieldError($("max"), wrongPrice ? "This should be more than the first price." : "");
  if (!designs) return;

  const words = filter.q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = designs.filter((d) => {
    const text = `${d.title} ${d.category} ${d.shopName}`.toLowerCase();
    return words.every((w) => text.includes(w))
      && (!filter.category || d.category === filter.category)
      && (!filter.shop || d.shopId === filter.shop)
      && (!filter.min || d.basePrice >= Number(filter.min))
      && (!filter.max || d.basePrice <= Number(filter.max))
      && (!filter.days || d.deliveryDays <= Number(filter.days));
  }).sort(SORTS[filter.sort]);

  // HCI: user control - each choice can be removed on its own
  const shopName = designs.find((d) => d.shopId === filter.shop)?.shopName || "This shop";
  const active = [["q", `"${filter.q}"`], ["category", filter.category], ["shop", shopName],
    ["min", `From ${rupees(filter.min)}`], ["max", `Up to ${rupees(filter.max)}`], ["days", `${filter.days} days or less`]].filter(([k]) => filter[k]);
  $("active").innerHTML = active.map(([k, text]) =>
    `<button type="button" class="chip on" data-remove="${k}" aria-label="Remove filter: ${esc(text)}">${esc(text)}${icon("x", 16)}</button>`).join("")
    + (active.length > 1 ? `<button type="button" class="link-btn" data-remove="all">Clear all</button>` : "");
  $("count").textContent = plural(found.length, "design");
  $("results").innerHTML = found.length
    ? `<div class="design-grid">${found.map(designCard).join("")}</div>`
    : `<div class="state"><p>${designs.length ? "No designs match your choices." : "No designs yet. Tailor shops will add them soon."}</p>${active.length ? `<button type="button" class="btn btn-outline" data-remove="all">Clear filters</button>` : ""}</div>`;
}

document.addEventListener("click", (e) => {
  const key = e.target.closest("[data-remove]")?.dataset.remove;
  if (!key) return;
  for (const k of key === "all" ? ["q", "category", "shop", "min", "max", "days"] : [key]) filter[k] = "";
  fillForm();
  show();
  $("count").tabIndex = -1;
  $("count").focus();        // the button is gone, so move keyboard users to the result count
});
$("filter-form").addEventListener("submit", (e) => e.preventDefault());
$("filter-form").addEventListener("input", (e) => {
  filter[e.target.name === "category" ? "category" : e.target.id] = e.target.value.trim();
  show();
});
$("sort").addEventListener("change", () => { filter.sort = $("sort").value; show(); });

async function load() {
  $("count").textContent = "Loading designs";
  $("results").innerHTML = `<div class="design-grid">${designSkeletons(6)}</div>`;
  try { designs = await getDesigns(); show(); }
  catch {
    $("count").textContent = "";
    errorBox($("results"), "We could not load the designs. Check your internet connection.", load);
  }
}
fillForm();
show();
load();
