// One order. The status changes on the page as soon as the shop changes it.
import { listenToOrder, cancelOrder, getShop } from "../db.js";
import { openPage, timeline, statusChip, factList, optionRows, priceBox, stateBox, errorBox, askUser, setBusy, toast, photo, dateText, esc } from "../ui.js";
import { sizeTable } from "../measure.js";

openPage("customer", ({ profile }, content) => {
  const id = new URLSearchParams(location.search).get("id");
  const missing = () => {
    document.title = "Order not found | Darzi";
    content.innerHTML = `<h1>Order not found</h1><div class="block">${stateBox("Check the link, or open the order from your list.", { href: "orders.html", text: "My orders" })}</div>`;
  };
  if (!id || id.includes("/")) return missing();
  let before = null, shop = null, busy = false;

  function show(o) {
    document.title = `Order ${o.orderNo} | Darzi`;
    const open = [...content.querySelectorAll("details[open]")].map((d) => d.id);       // keep opened parts open after an update
    const cancelled = o.status === "Cancelled";
    const at = o.statusHistory.at(-1).at;
    content.innerHTML = `
      <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="home.html">Home</a></li><li><a href="orders.html">My orders</a></li><li aria-current="page">${esc(o.orderNo)}</li></ol></nav>
      <div class="order-head"><img src="${esc(photo(o.design.image, 240))}" alt="" width="96" height="120">
        <div><h1>${esc(o.design.title)}</h1><p>Order ${esc(o.orderNo)}, placed ${dateText(o.createdAt) || "today"}</p><p class="muted">${esc(o.shopName)}</p>
          ${cancelled ? `<p style="margin-top: 8px">${statusChip(o.status)}</p>` : ""}</div></div>
      <section class="block" aria-labelledby="h-status"><h2 id="h-status">${cancelled ? "This order was cancelled" : { Received: "The tailor has your order", Cutting: "Your fabric is being cut", Stitching: "Your clothes are being stitched", Ready: o.delivery.method === "pickup" ? "Ready to pick up" : "Ready, on the way soon", Delivered: "Delivered" }[o.status]}</h2>
        ${cancelled ? `<p class="gap">Cancelled on ${dateText(at, true)}. You do not have to pay anything.</p>` : `${timeline(o)}<p class="muted">You asked for it by ${dateText(o.delivery.readyBy)}. This page updates by itself.</p>`}</section>
      <div class="split block">
        <section class="folds" aria-label="Order details">
          <details class="fold" id="d-price"><summary>Price</summary>${priceBox(o.price, o.options)}<p class="muted">Cash on delivery</p></details>
          <details class="fold" id="d-options"><summary>Fabric and style</summary>${factList(optionRows(o.options))}</details>
          <details class="fold" id="d-sizes"><summary>Measurements: ${esc(o.measurements.label)}</summary>${sizeTable(o.measurements)}</details>
          <details class="fold" id="d-delivery"><summary>${o.delivery.method === "pickup" ? "Pick up" : "Home delivery"}</summary>${factList([
            ...(o.delivery.method === "delivery" ? [["Address", `${o.delivery.address}, ${o.delivery.city}`]] : [["Shop", shop ? `${shop.address}, ${shop.city}` : o.shopName]]), ["Your number", o.delivery.phone]])}</details></section>
        <section aria-labelledby="h-help"><h2 class="sub" id="h-help">Need something?</h2>
          <p>${shop?.phone ? `Call ${esc(o.shopName)}: <a href="tel:${esc(shop.phone.replace(/[^\d+]/g, ""))}">${esc(shop.phone)}</a>` : `Contact ${esc(o.shopName)}.`}</p>
          <p style="margin-top: 8px"><a href="tailor.html?id=${encodeURIComponent(o.shopId)}">See the shop</a></p>
          ${o.status === "Received" ? `<button type="button" class="btn btn-outline gap" id="cancel">Cancel order</button>` : cancelled ? `<a class="btn btn-outline gap" href="designs.html">Browse designs</a>` : ""}</section></div>`;
    open.forEach((d) => { document.getElementById(d).open = true; });
    // HCI: user control and freedom - an order can be cancelled until cutting starts
    document.getElementById("cancel")?.addEventListener("click", async () => {
      const answer = await askUser({ title: "Cancel this order?", text: `${o.shopName} will stop working on order ${o.orderNo}. You cannot undo this.`, yes: "Cancel order", no: "Keep order" });
      const button = document.getElementById("cancel");
      if (answer !== "yes") return;
      if (!button) return toast("The tailor has already started, so this order cannot be cancelled.", "error");
      busy = true;
      setBusy(button, true, "Cancelling");
      try { await cancelOrder(o.id, profile.id); toast("Order cancelled"); }
      catch { toast("We could not cancel the order. Please try again.", "error"); }
      busy = false;
      const now = document.getElementById("cancel");
      if (now?.disabled) setBusy(now, false);
    });
  }

  const start = () => listenToOrder(id, (o) => {
    if (!o || o.customerUid !== profile.id) return missing();
    if (before && before.status !== o.status && !busy) toast(`Order status: ${o.status}`);
    const first = !before;
    before = o;
    show(o);
    if (first) getShop(o.shopId).then((s) => { shop = s; show(before); }).catch(() => {});
  }, (error) => error.code === "permission-denied" ? missing()       // also what Firebase answers for an order that does not exist
    : errorBox(content, "We could not load this order. Check your internet connection.", () => location.reload()));
  start();
});
