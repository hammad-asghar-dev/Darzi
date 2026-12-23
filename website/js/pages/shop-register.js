// A new tailor shop in three steps: account, shop, plan.
// Nothing is saved until the last button, then login, shop and first invoice are made together.
import { currentSession, makeLogin, logOut, friendlyError, homeFor } from "../auth.js";
import { registerShop } from "../db.js";
import { PLANS, CITIES, CATEGORIES } from "../config.js";
import { checkEmail, checkPassword, checkPhone, cleanPhone, atLeast, numberBetween, watchFields, setupPasswords } from "../forms.js";
import { setupPage, toastOnNextPage, setBusy, factList, icon, esc, rupees } from "../ui.js";

const $ = (id) => document.getElementById(id);
let user = null;         // set when the login exists already, so it is never made twice
let step = 1;

CITIES.forEach((c) => $("city").add(new Option(c, c)));
$("specialties").innerHTML = CATEGORIES.map((c) => `<label class="chip"><input type="checkbox" name="specialty" value="${c}">${icon("check", 16)}${c}</label>`).join("");
const wanted = new URLSearchParams(location.search).get("plan");
const limit = (n, word) => n === Infinity ? `Unlimited ${word}` : `${n} ${word}`;
$("plans").innerHTML = Object.entries(PLANS).map(([id, p]) => `<label class="option"><input type="radio" name="plan" value="${id}" ${id === (Object.hasOwn(PLANS, wanted) ? wanted : "free") ? "checked" : ""}>
  <span><strong>${p.name}, ${rupees(p.price)} a month</strong><small>${limit(p.orders, "orders a month")}, ${limit(p.designs, "designs").toLowerCase()}${id === "pro" ? ", shown first" : ""}</small></span></label>`).join("");

const { check, checkAll } = watchFields({
  "name": atLeast(2, "Enter your name."),
  "email": checkEmail,
  "password": checkPassword,
  "confirm": (v) => !v ? "Type your password again." : v === $("password").value ? "" : "The two passwords are not the same.",
  "shop-name": atLeast(3, "Enter the name of your shop."),
  "city": (v) => v ? "" : "Choose your city.",
  "address": atLeast(8, "Enter the shop number, market and area."),
  "phone": checkPhone,
  "price": numberBetween(100, 500000, "Enter a price from 100 to 500,000 rupees, numbers only.")
});
setupPasswords(() => { if ($("confirm").value) check("confirm"); });

const specialties = () => [...document.querySelectorAll("[name=specialty]:checked")].map((x) => x.value);
const plan = () => document.querySelector("[name=plan]:checked").value;
function checkSpecialties() {
  $("specialties-error").textContent = specialties().length ? "" : "Choose at least one.";
  return specialties().length > 0;
}
$("specialties").addEventListener("change", checkSpecialties);

function showMessage(text) {
  $("form-message").innerHTML = text ? `<div class="form-message error"><span>${esc(text)}</span></div>` : "";
}
function showStep(n, focus = true) {
  step = n;
  [1, 2, 3].forEach((i) => {
    $("step-" + i).hidden = i !== n;
    const item = $("stepper").children[i - 1];
    item.className = i < n ? "done" : i === n ? "current" : "";
    item.toggleAttribute("aria-current", i === n);
    if (i === n) item.setAttribute("aria-current", "step");
    item.querySelector(".dot").innerHTML = i < n ? icon("check", 16) : i;
  });
  if (n === 3) $("summary").innerHTML = factList([
    ["Your name", $("name").value.trim()], ["Email", user?.email || $("email").value.trim()], ["Shop", $("shop-name").value.trim()],
    ["Address", `${$("address").value.trim()}, ${$("city").value}`], ["Phone", cleanPhone($("phone").value)],
    ["You stitch", specialties().join(", ")], ["Price from", rupees($("price").value)]]);
  if (focus) { $("step-" + n).querySelector("h2").focus(); window.scrollTo(0, 0); }
}
document.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", () => { showMessage(""); showStep(step - 1); }));
$("step-1").addEventListener("submit", (e) => {
  e.preventDefault();
  showMessage("");
  if (checkAll(user ? ["name"] : ["name", "email", "password", "confirm"])) showStep(2);
});
$("step-2").addEventListener("submit", (e) => {
  e.preventDefault();
  const typesOk = checkSpecialties();
  if (checkAll(["shop-name", "city", "address", "phone", "price"]) && typesOk) showStep(3);
  else if (!document.querySelector("#step-2 [aria-invalid]")) document.querySelector("[name=specialty]").focus();
});
$("step-3").addEventListener("submit", async (e) => {
  e.preventDefault();
  if ($("open-shop").disabled) return;
  showMessage("");
  setBusy($("open-shop"), true, "Opening your shop");
  const name = $("name").value.trim();
  try {
    user ??= await makeLogin(name, $("email").value.trim(), $("password").value);
    $("login-fields").hidden = true;                    // the login exists now; only the shop is still needed
    await registerShop(user, name, {
      name: $("shop-name").value.trim(), city: $("city").value, address: $("address").value.trim(), phone: cleanPhone($("phone").value),
      about: "", specialties: specialties(), priceFrom: Number($("price").value), openingHours: "", logoUrl: "", coverUrl: ""
    }, plan());
    toastOnNextPage("Welcome! Your shop is open. Add your first design.");
    location.replace("dashboard.html#designs");
  } catch (error) {
    console.warn(error);
    setBusy($("open-shop"), false);
    if (!user) showStep(1);                              // the email or password was refused, so go where it can be fixed
    showMessage(user ? "Your login is ready, but the shop was not saved. Check your internet and press Open my shop again." : friendlyError(error));
  }
});

async function start() {
  let session = {};
  try { session = await currentSession(); } catch { showMessage("No internet connection. Check your connection and try again."); }
  setupPage(session);
  if (session.profile?.role === "customer") {
    $("content").innerHTML = `<div class="state"><p>You are logged in as a customer (${esc(session.profile.email)}). A shop needs its own account with a different email.</p><button type="button" class="btn" id="switch">Log out and register a shop</button></div>`;
    return $("switch").addEventListener("click", async () => { await logOut(); location.reload(); });
  }
  if (session.profile) return location.replace(homeFor(session.profile));
  if (session.user) {                                    // logged in, but the details were never saved
    user = session.user;
    $("login-fields").hidden = true;
    $("name").value = user.displayName || "";
  }
  showStep(1, false);
}
start();
