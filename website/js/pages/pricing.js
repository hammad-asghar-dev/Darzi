// Plans for tailor shops. Names, prices and limits come from config.js, so every page shows the same numbers.
import { PLANS } from "../config.js";
import { setupPage, icon, rupees } from "../ui.js";

setupPage();
const count = (n, word) => n === Infinity ? `Unlimited ${word}` : `${n} ${word}`;
const FOR = { free: "For trying Darzi or a small shop.", basic: "For a shop with regular orders.", pro: "For a busy shop that wants to be found first." };

document.getElementById("plans").innerHTML = Object.entries(PLANS).map(([id, p]) => `
  <section class="plan${id === "pro" ? " recommended" : ""}" aria-labelledby="plan-${id}">
    <h2 id="plan-${id}">${p.name}${id === "pro" ? '<span class="tag">Recommended</span>' : ""}</h2>
    <p class="muted">${FOR[id]}</p>
    <p class="big-price">${rupees(p.price)} <span>a month</span></p>
    <ul><li>${count(p.orders, "orders a month")}</li><li>${count(p.designs, "designs")}</li><li>${id === "pro" ? "Shown first with a Featured badge" : "Your own shop page"}</li></ul>
    <a class="btn ${id === "pro" ? "" : "btn-outline"} btn-block" href="shop-register.html?plan=${id}">${id === "free" ? "Start free" : `Choose ${p.name}`}</a>
  </section>`).join("");

const yes = `${icon("check", 18)} Yes`, no = `${icon("x", 18)} No`;
const rows = [
  ["Price each month", ...Object.values(PLANS).map((p) => rupees(p.price))],
  ["Orders each month", ...Object.values(PLANS).map((p) => p.orders === Infinity ? "Unlimited" : p.orders)],
  ["Designs", ...Object.values(PLANS).map((p) => p.designs === Infinity ? "Unlimited" : p.designs)],
  ["Shop page", yes, yes, yes],
  ["Order dashboard", yes, yes, yes],
  ["Shown first with Featured badge", no, no, yes]
];
document.getElementById("table").innerHTML = `<thead><tr><td></td>${Object.values(PLANS).map((p) => `<th scope="col">${p.name}</th>`).join("")}</tr></thead>
  <tbody>${rows.map(([name, ...cells]) => `<tr><th scope="row">${name}</th>${cells.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>`;
