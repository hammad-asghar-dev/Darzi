// Landing page: popular designs and featured tailors come from Firestore
import { getPopularDesigns, getFeaturedShops } from "../db.js";
import { setupPage, showSavedToast, designCard, designSkeletons, shopRow, rowSkeletons, stateBox, errorBox } from "../ui.js";

setupPage();
showSavedToast();

async function loadDesigns() {
  const box = document.getElementById("designs");
  box.innerHTML = `<div class="design-grid">${designSkeletons(3)}</div>`;
  try {
    const designs = await getPopularDesigns(6);
    box.innerHTML = designs.length
      ? `<div class="design-grid">${designs.map(designCard).join("")}</div>`
      : stateBox("No designs yet. Tailor shops will add them soon.");
  } catch {
    errorBox(box, "We could not load the designs. Check your internet connection.", loadDesigns);
  }
}
async function loadShops() {
  const box = document.getElementById("shops");
  box.innerHTML = rowSkeletons(2);
  try {
    const shops = await getFeaturedShops(4);
    box.innerHTML = shops.length
      ? `<ul class="shop-list">${shops.map(shopRow).join("")}</ul>`
      : stateBox("No featured tailors yet.");
  } catch {
    errorBox(box, "We could not load the tailors. Check your internet connection.", loadShops);
  }
}
loadDesigns();
loadShops();
