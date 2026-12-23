// Parts shared by every page: menu, footer, messages, dialogs, cards and loading states.
import { currentSession, homeFor, logOut, requireRole } from "./auth.js";
import { STATUSES, EXTRA_PRICES, OPTION_GROUPS } from "./config.js";

/* ---------- Small helpers ---------- */
// Makes text from users safe to place inside a page
export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
export const rupees = (amount) => "Rs " + Number(amount).toLocaleString("en-PK");
export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
// Dates like "5 Jan 2027". Takes a Firestore time or a plain "2027-01-05".
export function dateText(value, withTime = false) {
  if (!value) return "";
  const date = value.toDate ? value.toDate() : new Date(value + "T00:00");
  const day = date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return withTime ? `${day}, ${date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}` : day;
}

// Photos: only https links, and Unsplash photos are asked for in the size we need so pages load fast
export function photo(url, width) {
  if (!/^https:\/\//.test(url || "")) return "";
  if (!url.startsWith("https://images.unsplash.com/")) return url;
  return `${url.split("?")[0]}?auto=format&fit=crop&q=70&w=${width}`;
}

// Icons from Lucide (lucide.dev, free ISC licence)
const ICONS = {
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  received: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  cutting: '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>',
  stitching: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23"/>',
  ready: '<path d="M12 22V12M16 17l2 2 4-4"/><path d="M21 11.127V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.32-.753M3.29 7 12 12l8.71-5M7.5 4.27l8.997 5.148"/>',
  delivered: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  cancelled: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
  star: '<path d="m12 2 3.100 6.300 6.900 1-5 4.900 1.200 6.800-6.200-3.200L5.800 21 7 14.200 2 9.300l6.900-1Z"/>'
};
export function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}

/* ---------- Menu and footer ---------- */
const LINKS = [["designs.html", "Designs"], ["tailors.html", "Tailors"], ["pricing.html", "For tailor shops"]];

// Draws the menu at once, then fills in the account part when Firebase answers.
// Pages that already know the session can pass it in.
export async function setupPage(session) {
  const page = location.pathname.split("/").pop() || "index.html";
  const header = document.getElementById("navbar");
  header.className = "navbar";
  header.innerHTML = `
    <div class="container">
      <a class="logo" href="index.html"><img src="assets/logo.svg" alt="" width="32" height="32">Darzi</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-panel" aria-label="Menu">${icon("menu", 24)}</button>
      <nav class="nav-panel" id="nav-panel" aria-label="Main">
        <ul class="nav-links">${LINKS.map(([href, text]) =>
          `<li><a href="${href}"${href === page ? ' aria-current="page"' : ""}>${text}</a></li>`).join("")}</ul>
        <div class="nav-account"></div>
      </nav>
    </div>`;

  const toggle = header.querySelector(".nav-toggle");
  const panel = header.querySelector(".nav-panel");
  const setMenu = (open) => {
    panel.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.innerHTML = icon(open ? "x" : "menu", 24);
  };
  toggle.addEventListener("click", () => setMenu(!panel.classList.contains("open")));
  header.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 4);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.getElementById("footer").className = "site-footer";
  document.getElementById("footer").innerHTML = `
    <div class="container">
      <p>© 2026 Darzi. Student project for Human-Computer Interaction.</p>
      <ul>${LINKS.map(([href, text]) => `<li><a href="${href}">${text}</a></li>`).join("")}</ul>
    </div>`;

  const account = header.querySelector(".nav-account");
  try { session ??= await currentSession(); } catch { session = {}; }   // offline: show the logged-out menu
  if (session.profile) {
    account.innerHTML = `${session.profile.role === "customer" ? '<a href="orders.html">My orders</a>' : ""}<a href="${homeFor(session.profile)}">${session.profile.role === "customer" ? esc(session.profile.name.split(" ")[0]) + "'s account" : "My shop"}</a>
      <button class="link-btn" type="button">Log out</button>`;
    account.querySelector("button").addEventListener("click", async () => {
      await logOut();
      location.href = "index.html";
    });
  } else {
    account.innerHTML = `<a href="login.html">Log in</a><a class="btn" href="login.html#signup">Sign up</a>`;
  }
  return session;
}

/* ---------- Messages ---------- */
// HCI: visibility of system status - a short message confirms what happened
export function toast(message, type = "success") {
  let area = document.querySelector(".toast-area");
  if (!area) {
    area = document.createElement("div");
    area.className = "toast-area";
    area.setAttribute("aria-live", "polite");
    document.body.append(area);
  }
  const item = document.createElement("div");
  item.className = "toast";
  item.innerHTML = icon(type === "success" ? "check" : "alert") + `<span>${esc(message)}</span>`;
  area.append(item);
  setTimeout(() => item.remove(), 3000);
}
// Shows a toast on the next page, for example after signing up
export const toastOnNextPage = (message) => sessionStorage.setItem("toast", message);
export function showSavedToast() {
  const message = sessionStorage.getItem("toast");
  if (message) { sessionStorage.removeItem("toast"); toast(message); }
}

// A panel with any content, for example one order or one invoice. "Print" prints only this panel.
export function openPanel(title, html, onClose) {
  const box = document.createElement("dialog");
  box.className = "panel";
  box.setAttribute("aria-labelledby", "panel-title");
  box.innerHTML = `<div class="panel-head"><h2 id="panel-title" tabindex="-1">${esc(title)}</h2><button type="button" class="icon-btn" aria-label="Close">${icon("x", 24)}</button></div>
    <div class="panel-body">${html}</div>
    <div class="button-row panel-foot"><button type="button" class="btn btn-outline" data-print>Print</button></div>`;
  document.body.append(box);
  box.showModal();
  box.querySelector("h2").focus();
  box.querySelector(".icon-btn").addEventListener("click", () => box.close());
  box.querySelector("[data-print]").addEventListener("click", () => window.print());
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });      // a click outside closes it
  box.addEventListener("close", () => { box.remove(); onClose?.(); });
  return box;
}
// HCI: error prevention - ask before important actions.
// Gives "yes", "no", or null when closed with Esc.
export function askUser({ title, text, yes, no = "Cancel" }) {
  const box = document.createElement("dialog");
  box.className = "dialog";
  box.setAttribute("aria-labelledby", "dialog-title");
  box.innerHTML = `<h2 id="dialog-title">${esc(title)}</h2><p>${esc(text)}</p>
    <form method="dialog" class="actions">
      <button class="btn btn-outline" value="no">${esc(no)}</button>
      <button class="btn" value="yes">${esc(yes)}</button>
    </form>`;
  document.body.append(box);
  box.showModal();
  return new Promise((resolve) => box.addEventListener("close", () => {
    resolve(box.returnValue || null);
    box.remove();
  }));
}

/* ---------- Buttons and forms ---------- */
// Turns the button off and shows a spinner while saving
export function setBusy(button, busy, text) {
  if (busy) {
    button.dataset.label = button.innerHTML;
    button.disabled = true;
    button.innerHTML = `<span class="spinner" aria-hidden="true"></span>${esc(text)}`;
  } else {
    button.disabled = false;
    button.innerHTML = button.dataset.label;
  }
}
// Shows or clears the message under one field
export function setFieldError(input, message) {
  document.getElementById(input.id + "-error").textContent = message || "";
  if (message) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

/* ---------- Loading, empty and error states ---------- */
export function designSkeletons(count) {
  return `<div><div class="skeleton photo"></div><div class="skeleton line"></div><div class="skeleton line short"></div></div>`.repeat(count);
}
export const rowSkeletons = (count) => `<div class="skeleton row"></div>`.repeat(count);
export function stateBox(text, link) {
  return `<div class="state"><p>${esc(text)}</p>${link ? `<a class="btn btn-outline" href="${link.href}">${esc(link.text)}</a>` : ""}</div>`;
}
export function errorBox(container, text, retry) {
  container.innerHTML = `<div class="state" role="alert"><p>${esc(text)}</p><button class="btn btn-outline" type="button">Try again</button></div>`;
  container.querySelector("button").addEventListener("click", retry);
}

/* ---------- Cards ---------- */
export function designCard(d) {
  return `<article class="design-card">
    <div class="photo"><img src="${esc(photo(d.images?.[0], 500))}" alt="${esc(d.title)}" loading="lazy"></div>
    <h3><a href="design.html?id=${encodeURIComponent(d.id)}">${esc(d.title)}</a></h3>
    <p class="price">From ${rupees(d.basePrice)}</p>
    <p class="meta">${esc(d.shopName)}<br>${esc(d.category)}, ready in ${Number(d.deliveryDays)} days</p>
  </article>`;
}
export function shopRow(s) {
  const logo = photo(s.logoUrl, 120);
  const rating = s.reviewCount
    ? `<span class="rating">${icon("star", 16)}${Number(s.rating).toFixed(1)}<span class="visually-hidden">out of 5</span></span>`
    : `<span class="muted">New shop</span>`;
  return `<li class="shop-row">
    <span class="shop-logo">${logo ? `<img src="${esc(logo)}" alt="">` : esc(s.name[0])}</span>
    <div><h3><a href="tailor.html?id=${encodeURIComponent(s.id)}">${esc(s.name)}</a>${s.plan === "pro" ? '<span class="badge">Featured</span>' : ""}</h3>
      <p class="muted">${esc(s.city)}</p></div>
    <div class="side">${rating}<br>From ${rupees(s.priceFrom)}</div>
  </li>`;
}

/* ---------- Pages that need a login ---------- */
// Checks the account, draws the menu and then runs the page. Any loading problem shows "Try again".
export async function openPage(roles, run) {
  roles = [roles].flat();
  const content = document.getElementById("content");
  let session;
  try {
    session = await requireRole(...roles);
    setupPage(session);
    showSavedToast();
    if (session.allowed) return await run(session, content);
    const who = { customer: "customers", shop_owner: "tailor shops", super_admin: "the Darzi admin" }[roles[0]];
    content.innerHTML = stateBox(`This page is for ${who}.`, { href: homeFor(session.profile), text: "Go to your page" });
  } catch (error) {
    console.warn(error);
    if (!session) setupPage({});
    errorBox(content, "We could not load this page. Check your internet connection.", () => location.reload());
  }
}

/* ---------- Order parts ---------- */
// HCI: status is never shown by colour alone - always icon and word
export function statusChip(status) {
  return `<span class="status status-${esc(status.toLowerCase())}">${icon(status.toLowerCase(), 16)}${esc(status)}</span>`;
}
export const isActive = (order) => !["Delivered", "Cancelled"].includes(order.status);
export function orderRow(o) {
  return `<li class="order-row">
    <img src="${esc(photo(o.design.image, 160))}" alt="" width="64" height="80">
    <div class="what"><h3><a href="track.html?id=${encodeURIComponent(o.id)}">${esc(o.design.title)}</a></h3>
      <p class="muted">${esc(o.shopName)}<br>${esc(o.orderNo)}, ${dateText(o.createdAt) || "today"}</p></div>
    <p class="cost">${rupees(o.price.total)}</p>
    <div>${statusChip(o.status)}</div>
    <span class="link-look" aria-hidden="true">${isActive(o) ? "Track" : "View"}</span>
  </li>`;
}

// HCI: visibility of system status - shows where you are in the order. Finished steps are links.
const ORDER_STEPS = [["Measurements", "measurements.html?order=1"], ["Customize", "customize.html"], ["Checkout", "checkout.html"]];
export function orderStepper(current) {
  return `<nav aria-label="Order steps"><ol class="stepper">${ORDER_STEPS.map(([name, href], i) => {
    const number = `<span class="dot">${i < current ? icon("check", 16) : i + 1}</span>`;
    if (i < current) return `<li class="done"><a href="${href}">${number}${name}</a></li>`;
    return `<li${i === current ? ' class="current" aria-current="step"' : ""}>${number}${name}</li>`;
  }).join("")}</ol></nav>`;
}

export const factList = (rows) => `<dl class="facts">${rows.map(([name, value]) => `<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>`;
// "forShop" is for the tailor, who reads about the customer
export function optionRows(options, forShop) {
  return [
    ["Fabric", options.fabricSource === "tailor" ? "Tailor provides" + (options.fabric ? ` (${options.fabric})` : "") : forShop ? "Customer brings it" : "I will provide"],
    ...OPTION_GROUPS.map((g) => [g.label, options[g.key]]),
    ["Stitching", options.stitching === "premium" ? "Premium" : "Standard"],
    ...(options.notes ? [["Notes", options.notes]] : [])
  ];
}
export function priceRows(price, options) {
  return [
    ["Stitching", rupees(price.base)],
    ...(options.fabricSource === "tailor" ? [["Fabric from tailor", rupees(EXTRA_PRICES.tailorFabric)]] : []),
    ...(options.stitching === "premium" ? [["Premium stitching", rupees(EXTRA_PRICES.premiumStitching)]] : []),
    ...(price.delivery ? [["Home delivery", rupees(price.delivery)]] : [])
  ];
}
export function priceBox(price, options) {
  return `<div class="price-box">${factList(priceRows(price, options))}<p class="total"><span>Total</span><strong>${rupees(price.total)}</strong></p></div>`;
}

// Five steps from Received to Delivered, with the time each one happened
export function timeline(order) {
  const at = Object.fromEntries(order.statusHistory.map((h) => [h.status, h.at]));
  const now = STATUSES.indexOf(order.status);
  return `<ol class="timeline">${STATUSES.map((name, i) => {
    const state = i < now || order.status === "Delivered" ? "done" : i === now ? "current" : "next";
    const note = i <= now && at[name] ? dateText(at[name], true) : i <= now ? "Done" : "Not yet";
    return `<li class="${state}"${i === now ? ' aria-current="step"' : ""}><span class="dot">${icon(name.toLowerCase(), 20)}</span><strong>${name}</strong><span class="when">${note}</span></li>`;
  }).join("")}</ol>`;
}

/* ---------- Tabs that work with arrow keys ---------- */
export function setupTabs(tabs, onChange) {
  const choose = (tab, focus) => {
    tabs.forEach((t) => { t.setAttribute("aria-selected", t === tab); t.tabIndex = t === tab ? 0 : -1; });
    if (focus) tab.focus();
    onChange(tab);
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => choose(tab));
    tab.addEventListener("keydown", (e) => {
      const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (move) choose(tabs[(i + move + tabs.length) % tabs.length], true);
    });
  });
}
