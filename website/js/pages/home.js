// Customer home. This is a short version so login can be tested; the full page comes in Phase 2.
import { requireRole } from "../auth.js";
import { setupPage, showSavedToast, stateBox, errorBox, esc } from "../ui.js";

async function start() {
  const content = document.getElementById("content");
  try {
    const session = await requireRole("customer");
    setupPage(session);
    showSavedToast();
    content.innerHTML = session.allowed
      ? `<h1>Assalam-o-Alaikum, ${esc(session.profile.name.split(" ")[0])}</h1>
         <p style="margin: 12px 0 32px">You are logged in as ${esc(session.profile.email)}.</p>
         ${stateBox("No active orders yet. Find your next outfit.", { href: "designs.html", text: "Browse designs" })}`
      : stateBox("This page is for customers.", { href: "dashboard.html", text: "Go to your shop" });
  } catch {
    setupPage({});
    errorBox(content, "We could not load your account. Check your internet connection.", () => location.reload());
  }
}
start();
