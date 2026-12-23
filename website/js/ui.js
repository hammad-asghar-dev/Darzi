// Parts shared by every page: menu, footer, messages, dialogs, cards and loading states.
import { currentSession, homeFor, logOut } from "./auth.js";

/* ---------- Small helpers ---------- */
// Makes text from users safe to place inside a page
export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
export const rupees = (amount) => "Rs " + Number(amount).toLocaleString("en-PK");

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
    account.innerHTML = `<a href="${homeFor(session.profile)}">${esc(session.profile.name.split(" ")[0])}'s account</a>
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
