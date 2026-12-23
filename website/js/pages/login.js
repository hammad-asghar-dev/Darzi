// Log in, sign up and password reset
import { signUpCustomer, logIn, sendReset, currentSession, homeFor, safeNext, friendlyError } from "../auth.js";
import { createCustomerProfile } from "../db.js";
import { setupPage, toastOnNextPage, askUser, setBusy, icon, esc } from "../ui.js";
import { checkEmail, checkPassword, atLeast, watchFields, setupPasswords } from "../forms.js";

const $ = (id) => document.getElementById(id);
const next = safeNext(new URLSearchParams(location.search).get("next"));
// Shop owners only go back to shop pages; the other pages are for customers
const fits = (profile) => profile.role !== "shop_owner" || /^(dashboard|billing)\.html/.test(next);
const goTo = (profile) => location.replace((next && fits(profile)) ? next : homeFor(profile));

/* ---------- Tabs ---------- */
const tabs = [$("tab-login"), $("tab-signup")];
function openTab(tab, focus) {
  const signup = tab === $("tab-signup");
  tabs.forEach((t) => { t.setAttribute("aria-selected", t === tab); t.tabIndex = t === tab ? 0 : -1; });
  $("login-panel").hidden = signup;
  $("signup-panel").hidden = !signup;
  $("page-heading").textContent = signup ? "Make your account" : "Welcome back";
  showMessage("");
  if (focus) tab.focus();
}
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => openTab(tab));
  tab.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") openTab(tabs[1 - i], true);
  });
});
const openFromLink = () => { if (location.hash === "#signup") openTab($("tab-signup")); };
window.addEventListener("hashchange", openFromLink);

/* ---------- Messages ---------- */
function showMessage(text, type = "error") {
  $("form-message").innerHTML = text
    ? `<div class="form-message ${type}">${type === "success" ? icon("check") : ""}<span>${esc(text)}</span></div>` : "";
}

/* ---------- Checks. HCI: error prevention ---------- */
const { check, checkAll } = watchFields({
  "login-email": checkEmail,
  "login-password": (v) => v ? "" : "Enter your password.",
  "name": atLeast(2, "Enter your full name."),
  "email": checkEmail,
  "password": checkPassword,
  "confirm": (v) => !v ? "Type your password again." : v === $("password").value ? "" : "The two passwords are not the same."
});
setupPasswords(() => { if ($("confirm").value) check("confirm"); });

/* ---------- Actions ---------- */
let working = false;
async function run(form, busyText, action) {
  if (working) return;
  working = true;
  const button = form.querySelector("[type=submit]");
  showMessage("");
  setBusy(button, true, busyText);
  try { await action(); }
  catch (error) { showMessage(friendlyError(error)); }
  setBusy(button, false);
  working = false;
}

// The account exists but its details were never saved, for example the internet stopped during sign up
async function finishAccount(user) {
  const answer = await askUser({
    title: "Finish your account", text: "Do you want to order clothes, or do you have a tailor shop?",
    yes: "Order clothes", no: "I have a shop"
  });
  if (answer === "no") return location.replace("shop-register.html");
  if (answer === "yes") goTo(await createCustomerProfile(user, user.displayName || user.email.split("@")[0]));
}

$("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!checkAll(["login-email", "login-password"])) return;
  run(e.target, "Logging in", async () => {
    const { user, profile } = await logIn($("login-email").value.trim(), $("login-password").value);
    if (profile) goTo(profile); else await finishAccount(user);
  });
});

$("signup-form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!checkAll(["name", "email", "password", "confirm"])) return;
  run(e.target, "Making your account", async () => {
    const profile = await signUpCustomer($("name").value.trim(), $("email").value.trim(), $("password").value);
    toastOnNextPage("Your account is ready.");
    goTo(profile);
  });
});

$("forgot").addEventListener("click", async () => {
  if (!check("login-email")) { $("login-email").focus(); return; }
  $("forgot").disabled = true;
  try {
    await sendReset($("login-email").value.trim());
    showMessage("If this email has an account, we have sent a link to set a new password. Check your spam folder too.", "success");
  } catch (error) { showMessage(friendlyError(error)); }
  $("forgot").disabled = false;
});

/* ---------- Start ---------- */
openFromLink();
setupPage();
currentSession().then(({ user, profile }) => {
  if (working || !user) return;
  if (profile) goTo(profile); else finishAccount(user);
}).catch(() => showMessage("No internet connection. Check your connection and try again."));
