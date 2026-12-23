// One design: photos, price, what is included and the button that starts an order
import { getDesign, getShop } from "../db.js";
import { shopIsFull } from "../config.js";
import { startDraft } from "../draft.js";
import { setupPage, shopRow, stateBox, errorBox, photo, esc, rupees } from "../ui.js";

setupPage();
const content = document.getElementById("content");
const id = new URLSearchParams(location.search).get("id");

const missing = () => {
  document.title = "Design not found | Darzi";
  content.innerHTML = `<h1>Design not found</h1><div class="block">${stateBox("This design may have been removed by the shop.", { href: "designs.html", text: "Browse designs" })}</div>`;
};

async function load() {
  if (!id || id.includes("/")) return missing();
  try {
    const design = await getDesign(id);
    if (!design) return missing();
    show(design, await getShop(design.shopId));
  } catch { errorBox(content, "We could not load this design. Check your internet connection.", () => location.reload()); }
}

function show(d, shop) {
  document.title = `${d.title} | Darzi`;
  const images = (d.images || []).filter((url) => photo(url, 100));
  const list = (items) => `<ul>${(items || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  // HCI: error prevention - a shop that cannot take orders says so before the customer starts
  const closed = !shop ? "This shop is no longer on Darzi." : shopIsFull(shop) ? "This tailor is not taking more orders this month. Please choose another tailor." : "";
  content.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="designs.html">Designs</a></li><li aria-current="page">${esc(d.title)}</li></ol></nav>
    <div class="product">
      <div class="gallery">
        <img id="main-photo" src="${esc(photo(images[0], 1000))}" alt="${esc(d.title)}">
        ${images.length > 1 ? `<div class="thumbs">${images.map((url, i) =>
          `<button type="button" aria-pressed="${i === 0}" aria-label="Photo ${i + 1} of ${images.length}" data-photo="${i}"><img src="${esc(photo(url, 200))}" alt=""></button>`).join("")}</div>` : ""}
      </div>
      <div>
        <h1>${esc(d.title)}</h1>
        <p class="big-price">${rupees(d.basePrice)}</p>
        <p class="muted">Stitching price. ${esc(d.category)}, ready in about ${Number(d.deliveryDays)} days.</p>
        <p class="gap">${esc(d.description)}</p>
        ${closed ? `<p class="notice">${closed}</p><button class="btn btn-block" disabled>Start order</button>`
                 : `<a class="btn btn-block" id="start" href="measurements.html?order=1">Start order</a>`}
        <h2 class="sub">What you get</h2>${list(d.included)}
        <h2 class="sub">Fabrics</h2><p>You can bring your own fabric, or the tailor can provide one of these:</p>${list(d.fabricOptions)}
        ${shop ? `<h2 class="sub">Tailor</h2><ul class="shop-list">${shopRow(shop)}</ul>` : ""}
      </div>
    </div>`;
  document.getElementById("start")?.addEventListener("click", () => startDraft(d.id));
  content.querySelectorAll("[data-photo]").forEach((button) => button.addEventListener("click", () => {
    document.getElementById("main-photo").src = photo(images[button.dataset.photo], 1000);
    content.querySelectorAll("[data-photo]").forEach((b) => b.setAttribute("aria-pressed", b === button));
  }));
}
load();
