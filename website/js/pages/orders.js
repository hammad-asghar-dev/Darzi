// All orders of this customer in three tabs. The list updates live.
import { listenToCustomerOrders } from "../db.js";
import { openPage, orderRow, isActive, setupTabs, stateBox, errorBox, rowSkeletons } from "../ui.js";

const TABS = [
  ["active", "Active", isActive, "No active orders. Find your next outfit."],
  ["completed", "Completed", (o) => o.status === "Delivered", "Orders appear here after you get your clothes."],
  ["cancelled", "Cancelled", (o) => o.status === "Cancelled", "You have not cancelled any orders."]
];
openPage("customer", ({ profile }, content) => {
  let orders = null, current = TABS[0];
  content.innerHTML = `<h1>My orders</h1>
    <div class="tabs" role="tablist" aria-label="Orders">${TABS.map(([id, name], i) =>
      `<button class="tab" role="tab" type="button" id="tab-${id}" aria-controls="panel" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${name}</button>`).join("")}</div>
    <div id="panel" role="tabpanel" aria-labelledby="tab-active" tabindex="0">${rowSkeletons(3)}</div>`;
  const panel = document.getElementById("panel");
  function show() {
    if (!orders) return;
    TABS.forEach(([id, name, test]) => { document.getElementById("tab-" + id).textContent = `${name} (${orders.filter(test).length})`; });
    const list = orders.filter(current[2]);
    panel.innerHTML = list.length ? `<h2 class="visually-hidden">${current[1]} orders</h2><ul class="order-list">${list.map(orderRow).join("")}</ul>`
      : stateBox(current[3], current[0] === "cancelled" ? null : { href: "designs.html", text: "Browse designs" });
  }
  setupTabs([...content.querySelectorAll("[role=tab]")], (tab) => {
    current = TABS.find(([id]) => "tab-" + id === tab.id);
    panel.setAttribute("aria-labelledby", tab.id);
    show();
  });
  const load = () => {
    panel.innerHTML = rowSkeletons(3);
    listenToCustomerOrders(profile.id, (list) => { orders = list; show(); },
      () => errorBox(panel, "We could not load your orders. Check your internet connection.", load));
  };
  load();
});
