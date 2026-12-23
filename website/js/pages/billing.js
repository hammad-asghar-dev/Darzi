// The shop's plan and its invoices. Demo only: no real money is taken.
import { listenToShop, getInvoices, getShopDesigns, changePlan } from "../db.js";
import { PLANS, ordersUsed } from "../config.js";
import { openShopFrame, usageBar, limitNotice } from "../shop-frame.js";
import { openPage, openPanel, factList, askUser, errorBox, rowSkeletons, setBusy, toast, dateText, esc, rupees } from "../ui.js";

const ORDER = Object.keys(PLANS);
const number = (n, word) => n === Infinity ? `Unlimited ${word}` : `${n} ${word}`;

openPage(["shop_owner", "super_admin"], async (session, content) => {
  const { shopId, body, mark } = await openShopFrame(session, content);
  if (!shopId) return;
  mark("billing.html");
  let shop = null, designs = [], invoices = [], busy = false;
  body.innerHTML = rowSkeletons(4);
  const problem = () => errorBox(body, "We could not load your billing. Check your internet connection.", () => location.reload());
  const invoiceNo = (i) => i.id === "first" ? "INV-0001" : "INV-" + i.id.slice(0, 6).toUpperCase();

  function draw() {
    const plan = PLANS[shop.plan], current = ORDER.indexOf(shop.plan);
    body.innerHTML = `<h1>Billing</h1><p class="muted">Demo billing. No real payment is taken.</p>${limitNotice(shop)}
      <section class="usage gap" aria-labelledby="h-plan"><h2 id="h-plan">${plan.name} plan</h2><p class="big-price">${rupees(plan.price)} <span>a month</span></p>
        <p class="muted">${plan.price ? "Renews on" : "Next month starts for you on"} ${dateText(shop.planRenewsAt)}</p>
        <div class="gap">${usageBar(ordersUsed(shop), plan.orders, "orders this month")}${usageBar(designs.length, plan.designs, "designs")}</div></section>
      <section class="block" aria-labelledby="h-change"><h2 id="h-change">Change plan</h2><ul class="plan-list">${ORDER.map((id, i) => `<li><div><h3>${PLANS[id].name}</h3>
          <p class="muted">${number(PLANS[id].orders, "orders a month")}, ${number(PLANS[id].designs, "designs").toLowerCase()}${id === "pro" ? ", shown first with a Featured badge" : ""}</p></div>
        <p><strong>${rupees(PLANS[id].price)}</strong> a month</p>${i === current ? `<p class="now">Your plan</p>` : `<button type="button" class="btn ${i > current ? "" : "btn-outline"}" data-plan="${id}">${i > current ? "Upgrade" : "Downgrade"}<span class="visually-hidden"> to ${PLANS[id].name}</span></button>`}</li>`).join("")}</ul></section>
      <section class="block" aria-labelledby="h-invoices"><h2 id="h-invoices">Invoices</h2><table class="table invoices gap"><thead><tr><th scope="col">Date</th><th scope="col">Plan</th><th scope="col">Amount</th><th scope="col">Status</th><th scope="col"><span class="visually-hidden">Open</span></th></tr></thead>
        <tbody>${invoices.map((i) => `<tr><td data-label="Date">${dateText(i.date)}</td><td data-label="Plan">${PLANS[i.plan].name}</td><td data-label="Amount">${rupees(i.amount)}</td><td data-label="Status">${esc(i.status)}</td>
          <td><button type="button" class="link-btn" data-invoice="${esc(i.id)}">View<span class="visually-hidden"> invoice of ${dateText(i.date)}</span></button></td></tr>`).join("")}</tbody></table></section>`;
    body.querySelectorAll("[data-plan]").forEach((b) => b.addEventListener("click", () => choose(b.dataset.plan, b)));
    body.querySelectorAll("[data-invoice]").forEach((b) => b.addEventListener("click", () => {
      const i = invoices.find((x) => x.id === b.dataset.invoice);
      openPanel(`Invoice ${invoiceNo(i)}`, `<p><strong>Darzi</strong><br>Student project</p><p class="gap">For: ${esc(shop.name)}<br>${esc(shop.address)}, ${esc(shop.city)}</p>
        <div class="gap">${factList([["Date", dateText(i.date)], ["Plan", `${PLANS[i.plan].name}, one month`], ["Status", i.status]])}<p class="total"><span>Total</span><strong>${rupees(i.amount)}</strong></p></div>
        <p class="muted">This is a demo invoice. No money was taken.</p>`);
    }));
  }

  async function choose(id, button) {
    const next = PLANS[id], up = ORDER.indexOf(id) > ORDER.indexOf(shop.plan);
    // HCI: error prevention - explain what does not fit before a smaller plan is chosen
    if (designs.length > next.designs) {
      const extra = designs.length - next.designs;
      if (await askUser({ title: `${next.name} is too small`, text: `You have ${designs.length} designs and ${next.name} allows ${next.designs}. Delete ${extra} first.`, yes: "Go to my designs", no: "Close" }) === "yes") location.href = "dashboard.html#designs";
      return;
    }
    const full = ordersUsed(shop) >= next.orders ? ` You already have ${ordersUsed(shop)} orders this month, so customers cannot order until next month.` : "";
    const answer = await askUser({ title: `${up ? "Upgrade" : "Downgrade"} to ${next.name}?`, text: `The new price is ${rupees(next.price)} a month, starting today.${full} This is a demo, no real payment is taken.`, yes: up ? "Upgrade" : "Downgrade", no: "Keep my plan" });
    if (answer !== "yes") return;
    busy = true;
    if (button.isConnected) setBusy(button, true, "Saving");
    try {
      await changePlan(shopId, id);
      shop = { ...shop, plan: id };
      invoices = await getInvoices(shopId).catch(() => invoices);
      toast(`You are now on the ${next.name} plan`);
    } catch { toast("Your plan was not changed. Check your internet and try again.", "error"); }
    busy = false;
    draw();
  }

  try { [designs, invoices] = await Promise.all([getShopDesigns(shopId), getInvoices(shopId)]); }
  catch { return problem(); }
  listenToShop(shopId, (s) => { if (!s) return problem(); shop = s; if (!busy) draw(); }, problem);
});
