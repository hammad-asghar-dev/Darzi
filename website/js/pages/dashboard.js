// The shop's own page. The part after # chooses the section: overview, orders, designs or profile.
// Orders and shop details update live, so a new order appears without refreshing.
import { listenToShop, listenToShopOrders, setOrderStatus, getShopDesigns, addDesign, updateDesign, deleteDesign, updateShop } from "../db.js";
import { PLANS, STATUSES, CATEGORIES, CITIES, ordersUsed } from "../config.js";
import { openShopFrame, usageBar, limitNotice } from "../shop-frame.js";
import { sizeTable } from "../measure.js";
import { atLeast, numberBetween, checkPhone, cleanPhone, watchFields, photoOpens } from "../forms.js";
import { openPage, openPanel, statusChip, factList, optionRows, priceBox, stateBox, errorBox, rowSkeletons, askUser, setBusy, setFieldError, toast, photo, dateText, icon, esc, rupees, plural } from "../ui.js";

const NEXT_HELP = { Received: "The order goes back to new.", Cutting: "The customer can no longer cancel.", Stitching: "The customer will see that stitching has started.",
  Ready: "The customer will see that the clothes are ready.", Delivered: "This finishes the order. You cannot change it after this." };
const FILTERS = [["open", "Open orders", (o) => !["Delivered", "Cancelled"].includes(o.status)], ["new", "New", (o) => o.status === "Received"],
  ["progress", "In progress", (o) => ["Cutting", "Stitching"].includes(o.status)], ["ready", "Ready", (o) => o.status === "Ready"],
  ["done", "Delivered", (o) => o.status === "Delivered"], ["cancelled", "Cancelled", (o) => o.status === "Cancelled"], ["all", "All orders", () => true]];

openPage(["shop_owner", "super_admin"], async (session, content) => {
  const { shopId, body, mark } = await openShopFrame(session, content);
  if (!shopId) return;
  const $ = (id) => document.getElementById(id);
  let shop = null, orders = null, designs = null, failed = false, filter = "open", panel = null, panelOrder = null;

  const section = () => ["orders", "designs", "profile"].find((s) => location.hash.split("/")[0] === "#" + s) || "overview";
  const problem = () => { failed = true; errorBox(body, "We could not load your shop. Check your internet connection.", () => location.reload()); };

  /* ---------- Orders ---------- */
  // Finished orders show only the status. HCI: constraints - they cannot be changed by mistake.
  const statusControl = (o, where) => ["Delivered", "Cancelled"].includes(o.status) ? statusChip(o.status)
    : `<select class="input status-select" id="${where}-${esc(o.id)}" data-status="${esc(o.id)}" aria-label="Status of order ${esc(o.orderNo)}">${STATUSES.map((s) => `<option${s === o.status ? " selected" : ""}>${s}</option>`).join("")}</select>`;
  function orderTable(list) {
    return `<table class="table shop-orders"><thead><tr><th scope="col">Order</th><th scope="col">Customer</th><th scope="col">Design</th><th scope="col">Ordered</th><th scope="col">Needed by</th><th scope="col">Status</th></tr></thead>
      <tbody>${list.map((o) => `<tr><td data-label="Order"><button type="button" class="link-btn" data-open="${esc(o.id)}">${esc(o.orderNo)}<span class="visually-hidden">, open details</span></button></td>
        <td data-label="Customer">${esc(o.customerName.split(" ")[0])}</td><td data-label="Design">${esc(o.design.title)}</td><td data-label="Ordered">${dateText(o.createdAt) || "Now"}</td>
        <td data-label="Needed by">${dateText(o.delivery.readyBy)}</td><td data-label="Status">${statusControl(o, "row")}</td></tr>`).join("")}</tbody></table>`;
  }
  function showOrders() {
    const list = orders.filter(FILTERS.find(([id]) => id === filter)[2]);
    body.innerHTML = `<h1>Orders</h1>${limitNotice(shop)}
      <div class="results-bar gap"><p role="status">${plural(list.length, "order")}</p><div class="sort"><label for="show">Show</label>
        <select class="input" id="show">${FILTERS.map(([id, name, test]) => `<option value="${id}"${id === filter ? " selected" : ""}>${name} (${orders.filter(test).length})</option>`).join("")}</select></div></div>
      ${list.length ? orderTable(list) : stateBox(orders.length ? "No orders here." : "No orders yet. New orders appear here by themselves.", orders.length ? null : { href: "#designs", text: "See my designs" })}`;
    $("show").addEventListener("change", (e) => { filter = e.target.value; showOrders(); $("show").focus(); });
  }
  function showOverview() {
    const count = (id) => orders.filter(FILTERS.find(([f]) => f === id)[2]).length;
    const now = new Date();
    const earned = orders.filter((o) => o.status === "Delivered").filter((o) => {
      const at = o.statusHistory.at(-1).at.toDate();
      return at.getMonth() === now.getMonth() && at.getFullYear() === now.getFullYear();
    }).reduce((sum, o) => sum + o.price.total, 0);
    const fresh = orders.filter((o) => o.status === "Received");
    body.innerHTML = `<h1>${esc(shop.name)}</h1>${limitNotice(shop)}
      <ul class="numbers">${[["new", "New orders"], ["progress", "In progress"], ["ready", "Ready"]].map(([id, name]) => `<li><a href="#orders" data-filter="${id}"><strong>${count(id)}</strong><span>${name}</span></a></li>`).join("")}
        <li><div><strong>${rupees(earned)}</strong><span>Earned this month, from delivered orders</span></div></li></ul>
      <section class="usage" aria-label="Plan"><h2 class="sub">${PLANS[shop.plan].name} plan</h2>${usageBar(ordersUsed(shop), PLANS[shop.plan].orders, "orders this month")}<p><a href="billing.html">See billing</a></p></section>
      <section class="block" aria-labelledby="h-new"><div class="section-head"><h2 id="h-new">New orders</h2><a href="#orders">All orders</a></div>
        ${fresh.length ? orderTable(fresh.slice(0, 5)) : stateBox(designs?.length === 0 ? "Add your first design so customers can order." : "No new orders right now.", designs?.length === 0 ? { href: "#designs/new", text: "Add a design" } : null)}</section>`;
  }
  const orderHtml = (o) => `
      <div class="panel-status"><strong>Status</strong>${statusControl(o, "panel")}</div>
      ${factList([["Customer", o.customerName], ["Phone", o.delivery.phone], ["Ordered", dateText(o.createdAt, true)], ["Needed by", dateText(o.delivery.readyBy)],
        [o.delivery.method === "delivery" ? "Deliver to" : "Pick up", o.delivery.method === "delivery" ? `${o.delivery.address}, ${o.delivery.city}` : "Customer comes to the shop"]])}
      <h3>${esc(o.design.title)}</h3>${factList(optionRows(o.options, true))}
      <h3>Measurements: ${esc(o.measurements.label)}${o.measurements.sizeType === "kids" ? " (child)" : ""}</h3>${sizeTable(o.measurements)}
      <h3>Price</h3>${priceBox(o.price, o.options)}<p class="muted">Cash on delivery</p>`;
  function openOrder(id) {
    const o = orders.find((x) => x.id === id);
    panelOrder = id;
    panel = openPanel(`Order ${o.orderNo}`, orderHtml(o), () => {
      panel = null;
      body.querySelector(`[data-open="${CSS.escape(id)}"]`)?.focus();      // back to where the user was
    });
  }
  // One listener for every status list, in the table and in the open order
  document.addEventListener("change", async (e) => {
    const id = e.target.dataset?.status;
    if (!id) return;
    const select = e.target, o = orders.find((x) => x.id === id), status = select.value;
    const answer = await askUser({ title: `Change to ${status}?`, text: `Order ${o.orderNo} for ${o.customerName.split(" ")[0]}. ${NEXT_HELP[status]}`, yes: `Yes, ${status}`, no: "Keep as it is" });
    const latest = orders.find((x) => x.id === id);
    if (answer !== "yes" || latest.status === status) { draw(); return; }
    if (["Cancelled", "Delivered"].includes(latest.status)) { draw(); return toast(`This order is already ${latest.status.toLowerCase()}.`, "error"); }
    select.disabled = true;
    try { await setOrderStatus(id, status, session.profile.id); toast(`Order ${o.orderNo}: ${status}`); }
    catch { draw(); toast("The status was not changed. Check your internet and try again.", "error"); }
  });
  body.addEventListener("click", (e) => {
    const open = e.target.closest("[data-open]"), number = e.target.closest("[data-filter]");
    if (open) openOrder(open.dataset.open);
    if (number) filter = number.dataset.filter;
  });

  /* ---------- Designs ---------- */
  async function loadDesigns() {
    try { designs = (await getShopDesigns(shopId)).sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)); return true; }
    catch { return false; }
  }
  async function showDesigns() {
    if (!designs) {
      body.innerHTML = `<h1>My designs</h1><div class="gap">${rowSkeletons(3)}</div>`;
      const ok = await loadDesigns();
      if (section() !== "designs") return;
      if (!ok) return errorBox(body, "We could not load your designs.", showDesigns);
    }
    const [, action] = location.hash.split("/");
    if (action) {
      const design = designs.find((d) => d.id === action);
      if (action === "new" ? !full() : design) return showDesignForm(design);
      return location.replace("#designs");
    }
    const max = PLANS[shop.plan].designs;
    body.innerHTML = `<h1>My designs</h1>
      <div class="results-bar gap"><p>${max === Infinity ? plural(designs.length, "design") : `${designs.length} of ${max} designs`}</p>
        ${full() ? "" : `<a class="btn" href="#designs/new">Add a design</a>`}</div>
      ${full() ? `<p class="notice">Your ${PLANS[shop.plan].name} plan allows ${max} designs. <a href="billing.html">Upgrade</a> or delete one to add another.</p>` : ""}
      ${designs.length ? `<ul class="order-list">${designs.map((d) => `<li class="design-row"><img src="${esc(photo(d.images?.[0], 160))}" alt="" width="64" height="80">
          <div><h2><a href="design.html?id=${encodeURIComponent(d.id)}">${esc(d.title)}</a></h2><p class="muted">${esc(d.category)}, ${rupees(d.basePrice)}, ${plural(d.deliveryDays, "day")}</p></div>
          <div class="button-row"><a class="btn btn-outline" href="#designs/${encodeURIComponent(d.id)}">Change<span class="visually-hidden"> ${esc(d.title)}</span></a><button type="button" class="btn btn-outline" data-delete="${esc(d.id)}">Delete<span class="visually-hidden"> ${esc(d.title)}</span></button></div></li>`).join("")}</ul>`
        : stateBox("You have no designs yet. Customers can order only after you add one.")}`;
    body.querySelectorAll("[data-delete]").forEach((b) => b.addEventListener("click", async () => {
      const d = designs.find((x) => x.id === b.dataset.delete);
      if (await askUser({ title: `Delete "${d.title}"?`, text: "Customers will not see it any more. Orders you already have are not affected.", yes: "Delete", no: "Keep" }) !== "yes") return;
      setBusy(b, true, "Deleting");
      try { await deleteDesign(d.id); designs = designs.filter((x) => x !== d); showDesigns(); toast("Design deleted"); }
      catch { setBusy(b, false); toast("The design was not deleted. Please try again.", "error"); }
    }));
  }
  const full = () => designs.length >= PLANS[shop.plan].designs;
  const field = (id, label, value, attrs = "", help = "") => `<div class="field"><label for="${id}">${label}</label><input class="input" id="${id}" value="${esc(value)}" ${attrs} aria-describedby="${help ? id + "-help " : ""}${id}-error">${help ? `<p class="help" id="${id}-help">${help}</p>` : ""}<p class="field-error" id="${id}-error"></p></div>`;
  const area = (id, label, value, max, help = "") => `<div class="field"><label for="${id}">${label}</label><textarea class="input" id="${id}" rows="3" maxlength="${max}" aria-describedby="${help ? id + "-help " : ""}${id}-error">${esc(value)}</textarea>${help ? `<p class="help" id="${id}-help">${help}</p>` : ""}<p class="field-error" id="${id}-error"></p></div>`;
  const picker = (id, label, items, value) => `<div class="field"><label for="${id}">${label}</label><select class="input" id="${id}">${items.map((c) => `<option${c === value ? " selected" : ""}>${c}</option>`).join("")}</select></div>`;
  const listFrom = (text) => text.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8);
  const noPhoto = "This link does not open a photo. Right-click the photo and choose Copy image address.";

  function showDesignForm(d) {
    const old = d?.images?.[0] || "";
    body.innerHTML = `<h1>${d ? "Change design" : "Add a design"}</h1><form id="form" class="shop-form gap" novalidate>
      ${field("title", "Name", d?.title, 'maxlength="60"', "For example Blue Cotton Kurta")}
      ${picker("category", "Type", CATEGORIES, d?.category)}
      <div class="two">${field("price", "Price in rupees", d?.basePrice, 'type="number" inputmode="numeric" min="100" max="500000"')}
        ${field("days", "Days to make it", d?.deliveryDays, 'type="number" inputmode="numeric" min="1" max="120"')}</div>
      ${field("image", "Link to a photo", old, 'type="url" inputmode="url"', "Use a clear photo that you are allowed to use. The link starts with https://")}
      <img id="preview" class="preview" alt="Your photo" ${photo(old, 300) ? `src="${esc(photo(old, 300))}"` : "hidden"}>
      ${area("description", "About this design", d?.description, 400)}
      ${field("fabrics", "Fabrics you can provide", d?.fabricOptions?.join(", "), 'maxlength="150"', "Put a comma between them, for example Cotton, Lawn")}
      ${field("included", "What the customer gets", d?.included?.join(", "), 'maxlength="200"', "For example Kameez, Shalwar")}
      <div class="button-row"><a class="btn btn-outline" href="#designs">Cancel</a><button class="btn" type="submit" id="save">Save design</button></div></form>`;
    const { checkAll } = watchFields({
      "title": atLeast(3, "Enter a name for the design."),
      "price": numberBetween(100, 500000, "Enter a price from 100 to 500,000."),
      "days": numberBetween(1, 120, "Enter 1 to 120 days."),
      "image": (v) => /^https:\/\/\S+$/.test(v.trim()) ? "" : "Paste a link that starts with https://",
      "description": atLeast(10, "Write one or two sentences about the design."),
      "included": atLeast(3, "Write at least one thing, for example Kurta.")
    });
    $("image").addEventListener("change", async () => {
      const url = $("image").value.trim();
      const ok = await photoOpens(url);
      if (!$("image") || $("image").value.trim() !== url) return;
      $("preview").hidden = !ok;
      if (ok) $("preview").src = url; else if (/^https:/.test(url)) setFieldError($("image"), noPhoto);
    });
    $("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      if ($("save").disabled || !checkAll()) return;
      setBusy($("save"), true, "Saving");
      const image = $("image").value.trim();
      if (image !== old && !await photoOpens(image)) {
        setBusy($("save"), false);
        setFieldError($("image"), noPhoto);
        return $("image").focus();
      }
      const data = { title: $("title").value.trim(), category: $("category").value, basePrice: Number($("price").value), deliveryDays: Number($("days").value),
        images: [image, ...(image === old ? d.images.slice(1) : [])], description: $("description").value.trim(), fabricOptions: listFrom($("fabrics").value), included: listFrom($("included").value) };
      try {
        if (d) await updateDesign(d.id, data); else await addDesign(shop, data);
        await loadDesigns();
        location.hash = "designs";
        toast(d ? "Design saved" : "Design added. Customers can see it now.");
      } catch (error) {
        console.warn(error);
        if ($("save")) setBusy($("save"), false);
        toast(error.message === "design-limit" ? "You have reached the design limit of your plan." : "The design was not saved. Check your internet and try again.", "error");
      }
    });
  }

  /* ---------- Shop profile ---------- */
  function showProfile() {
    body.innerHTML = `<h1>Shop profile</h1><p class="gap">Customers see this on <a href="tailor.html?id=${encodeURIComponent(shop.id)}">your shop page</a>.</p>
      <form id="form" class="shop-form gap" novalidate>${field("name", "Shop name", shop.name, 'maxlength="50"')}
      ${picker("city", "City", CITIES, shop.city)}${field("address", "Shop address", shop.address, 'maxlength="150"')}
      ${field("phone", "Mobile number", shop.phone, 'type="tel" maxlength="12"')}${field("price", "Your lowest stitching price in rupees", shop.priceFrom, 'type="number" inputmode="numeric" min="100" max="500000"')}
      <fieldset class="field"><legend>What do you stitch?</legend><div class="chips">${CATEGORIES.map((c) => `<label class="chip"><input type="checkbox" name="specialty" value="${c}" ${shop.specialties.includes(c) ? "checked" : ""}>${icon("check", 16)}${c}</label>`).join("")}</div><p class="field-error" id="specialties-error" role="alert"></p></fieldset>
      ${area("about", "About the shop", shop.about, 400, "Say what you do well. Two sentences are enough.")}
      ${field("hours", "Opening hours", shop.openingHours, 'maxlength="80"', "For example Monday to Saturday, 11 am to 9 pm")}
      ${field("cover", "Link to a photo of your shop (optional)", shop.coverUrl, 'type="url"', "The link starts with https://")}
      <button class="btn" type="submit" id="save">Save</button></form>`;
    const { checkAll } = watchFields({
      "name": atLeast(3, "Enter the name of your shop."), "address": atLeast(8, "Enter the shop number, market and area."), "phone": checkPhone,
      "price": numberBetween(100, 500000, "Enter a price from 100 to 500,000."),
      "cover": (v) => !v.trim() || /^https:\/\/\S+$/.test(v.trim()) ? "" : "Paste a link that starts with https://"
    });
    $("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const specialties = [...document.querySelectorAll("[name=specialty]:checked")].map((x) => x.value);
      $("specialties-error").textContent = specialties.length ? "" : "Choose at least one.";
      if ($("save").disabled || !checkAll() || !specialties.length) return;
      setBusy($("save"), true, "Saving");
      const cover = $("cover").value.trim();
      if (cover && cover !== shop.coverUrl && !await photoOpens(cover)) { setBusy($("save"), false); setFieldError($("cover"), noPhoto); return $("cover").focus(); }
      try {
        await updateShop(shop.id, { name: $("name").value.trim(), city: $("city").value, address: $("address").value.trim(), phone: cleanPhone($("phone").value),
          priceFrom: Number($("price").value), specialties, about: $("about").value.trim(), openingHours: $("hours").value.trim(), coverUrl: cover });
        toast("Shop profile saved");
      } catch { toast("Your changes were not saved. Check your internet and try again.", "error"); }
      if ($("save")) setBusy($("save"), false);
    });
  }

  /* ---------- Drawing ---------- */
  function draw() {
    if (failed || !shop || !orders) return;
    const now = section(), focused = document.activeElement?.id;
    document.title = { overview: "My shop", orders: "Orders", designs: "My designs", profile: "Shop profile" }[now] + " | Darzi";
    mark(`dashboard.html#${now}`);
    ({ overview: showOverview, orders: showOrders, designs: showDesigns, profile: showProfile })[now]();
    if (focused && document.activeElement?.id !== focused) $(focused)?.focus();       // a live update must not lose the user's place
    const o = panel && orders.find((x) => x.id === panelOrder);
    if (o) { panel.querySelector(".panel-body").innerHTML = orderHtml(o); if (focused?.startsWith("panel-")) $(focused)?.focus(); }
  }
  // Forms are never redrawn by a live update, so nothing typed is lost
  const redraw = () => { if (!body.querySelector("form")) draw(); };

  body.innerHTML = rowSkeletons(4);
  window.addEventListener("hashchange", () => { draw(); window.scrollTo(0, 0); });
  listenToShop(shopId, (s) => { if (!s) return problem(); shop = s; redraw(); }, problem);
  listenToShopOrders(shopId, (list) => {
    const known = orders && new Set(orders.map((o) => o.id));
    orders = list;
    redraw();
    list.filter((o) => known && !known.has(o.id)).forEach((o) => toast(`New order: ${o.design.title}`));
  }, problem);
  loadDesigns().then((ok) => { if (ok && section() === "overview") redraw(); });
});
