// The side menu shared by the shop pages. The admin can also choose which shop to look at.
import { getShops } from "./db.js";
import { logOut } from "./auth.js";
import { PLANS, ordersUsed } from "./config.js";
import { esc, stateBox } from "./ui.js";

const VIEW = "darzi-viewing-shop";
const LINKS = [["dashboard.html#overview", "Dashboard"], ["dashboard.html#orders", "Orders"], ["dashboard.html#designs", "My designs"],
  ["billing.html", "Billing"], ["dashboard.html#profile", "Shop profile"]];

// Draws the menu and returns { shopId, body, mark }. shopId is null when there is no shop to show.
export async function openShopFrame({ profile }, content) {
  const admin = profile.role === "super_admin";
  let shopId = profile.shopId, shops = [];
  if (admin) {
    shops = (await getShops()).sort((a, b) => a.name.localeCompare(b.name));
    shopId = shops.find((s) => s.id === sessionStorage.getItem(VIEW))?.id || shops[0]?.id || null;
  }
  if (!shopId) {
    content.innerHTML = `<h1>Shops</h1><div class="block">${stateBox("There are no shops yet.", { href: "seed.html", text: "Load example shops" })}</div>`;
    return { shopId };
  }
  content.innerHTML = `<div class="shop-frame"><div class="side-menu">
      ${admin ? `<div class="field"><label for="viewing">Viewing shop</label><select class="input" id="viewing">${shops.map((s) => `<option value="${esc(s.id)}"${s.id === shopId ? " selected" : ""}>${esc(s.name)}</option>`).join("")}</select></div>` : ""}
      <nav aria-label="Shop"><ul>${LINKS.map(([href, text]) => `<li><a href="${href}">${text}</a></li>`).join("")}${admin ? '<li><a href="seed.html">Demo data</a></li>' : ""}
        <li><button type="button" class="link-btn" id="shop-logout">Log out</button></li></ul></nav></div><div id="shop-body"></div></div>`;
  document.getElementById("viewing")?.addEventListener("change", (e) => { sessionStorage.setItem(VIEW, e.target.value); location.reload(); });
  document.getElementById("shop-logout").addEventListener("click", async () => { await logOut(); location.href = "index.html"; });
  const mark = (href) => content.querySelectorAll(".side-menu a").forEach((a) =>
    a.getAttribute("href") === href ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  return { shopId, body: document.getElementById("shop-body"), mark };
}

// "14 of 20 orders this month" with a bar. HCI: visibility of system status, with a warning from 80%.
export function usageBar(used, max, word) {
  if (max === Infinity) return `<p>${used} ${used === 1 ? word.replace(/^(\w+)s\b/, "$1") : word} <span class="muted">(unlimited)</span></p>`;
  const share = used / max;
  return `<p id="use-${word.split(" ")[0]}">${used} of ${max} ${word}</p>
    <progress class="progress${share >= 0.8 ? " high" : ""}" value="${Math.min(used, max)}" max="${max}" aria-labelledby="use-${word.split(" ")[0]}"></progress>
    ${share >= 1 ? '<p class="warn">You have reached the limit.</p>' : share >= 0.8 ? '<p class="warn">You are close to the limit.</p>' : ""}`;
}
export function limitNotice(shop) {
  const used = ordersUsed(shop), max = PLANS[shop.plan].orders;
  if (used < max) return "";
  return `<div class="notice"><p><strong>Customers cannot order from you now.</strong> You have used all ${max} orders of the ${PLANS[shop.plan].name} plan this month.</p><p style="margin-top: 8px"><a href="billing.html">Upgrade your plan</a></p></div>`;
}
