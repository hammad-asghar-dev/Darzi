// Last step: delivery, date and "Place order"
import { getDesign, getShop, placeOrder } from "../db.js";
import { CITIES, EXTRA_PRICES, orderPrice, sizeTypeFor, shopIsFull } from "../config.js";
import { getDraft, saveDraft, clearDraft } from "../draft.js";
import { openPage, orderStepper, priceBox, factList, optionRows, stateBox, setBusy, setFieldError, photo, dateText, esc, rupees, plural } from "../ui.js";

// "2027-01-05" for a day in the user's own time zone
function dayFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}
const FULL = "This tailor is not taking more orders this month. Please choose another tailor.";

openPage("customer", async ({ profile }, content) => {
  const draft = getDraft();
  const design = draft && await getDesign(draft.designId);
  const goBack = (text, href, label) => { content.innerHTML = `<h1>Checkout</h1><div class="block">${stateBox(text, { href, text: label })}</div>`; };
  if (!design) return goBack("You have not started an order yet.", "designs.html", "Browse designs");
  if (draft.measurements?.sizeType !== sizeTypeFor(design)) return goBack("Add measurements first.", "measurements.html?order=1", "Add measurements");
  if (!draft.options) return goBack("Choose collar, cuffs and fabric first.", "customize.html", "Customize");
  const shop = await getShop(design.shopId);
  if (!shop || shopIsFull(shop)) return goBack(shop ? FULL : "This shop is no longer on Darzi.", "tailors.html", "See other tailors");

  const { options, measurements } = draft;
  const saved = { method: "pickup", address: "", city: shop.city, phone: "", ...draft.delivery };
  const minDay = dayFromNow(design.deliveryDays), maxDay = dayFromNow(365);
  if (!saved.readyBy || saved.readyBy < minDay) saved.readyBy = minDay;
  const field = (id, label, input, help = "") => `<div class="field"><label for="${id}">${label}</label>${input}${help ? `<p class="help" id="${id}-help">${help}</p>` : ""}<p class="field-error" id="${id}-error"></p></div>`;
  const describe = (id, help) => `aria-describedby="${help ? id + "-help " : ""}${id}-error"`;

  content.innerHTML = `${orderStepper(2)}<h1>Checkout</h1>
    <div class="with-side"><form id="form" novalidate>
      <fieldset class="group"><legend>How do you want to get your clothes?</legend><div class="options two-up">
        ${[["pickup", "Pick up from the shop", `${shop.address}, ${shop.city}`], ["delivery", "Home delivery", "+ " + rupees(EXTRA_PRICES.homeDelivery)]].map(([v, t, n]) =>
          `<label class="option"><input type="radio" name="method" value="${v}" ${saved.method === v ? "checked" : ""}><span><strong>${t}</strong><small>${esc(n)}</small></span></label>`).join("")}</div></fieldset>
      <div id="address-fields">
        ${field("address", "House, street and area", `<input class="input" id="address" autocomplete="street-address" maxlength="150" value="${esc(saved.address)}" ${describe("address")}>`)}
        ${field("city", "City", `<select class="input" id="city" ${describe("city")}>${CITIES.map((c) => `<option${c === saved.city ? " selected" : ""}>${c}</option>`).join("")}</select>`)}</div>
      ${field("phone", "Mobile number", `<input class="input" id="phone" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="12" value="${esc(saved.phone)}" ${describe("phone", 1)}>`, "The tailor may call you about the order. Example: 0300-1234567")}
      ${field("readyBy", "When do you need it?", `<input class="input" id="readyBy" type="date" min="${minDay}" max="${maxDay}" value="${esc(saved.readyBy)}" ${describe("readyBy", 1)}>`, `This design takes ${plural(design.deliveryDays, "day")}, so the first possible date is ${dateText(minDay)}.`)}
      <fieldset class="group"><legend>Payment</legend><div class="options two-up">
        <label class="option"><input type="radio" name="payment" checked><span><strong>Cash on delivery</strong><small>Pay when you get your clothes</small></span></label>
        <label class="option off"><input type="radio" name="payment" disabled><span><strong>Bank card</strong><small>Coming soon</small></span></label></div></fieldset>
      <label class="check"><input type="checkbox" id="terms"> <span>I have checked my measurements. I can cancel for free until the tailor starts cutting.</span></label>
      <p class="form-message error" id="message" role="alert" hidden></p>
      <p class="help" id="todo" role="status"></p>
      <div class="button-row"><a class="btn btn-outline" href="customize.html">Back</a><button class="btn" id="place" disabled>Place order</button></div>
    </form>
    <aside class="side-box" aria-labelledby="sum"><h2 id="sum">Your order</h2>
      <div class="mini"><img src="${esc(photo(design.images[0], 160))}" alt="" width="64" height="80"><p><strong>${esc(design.title)}</strong><br><span class="muted">${esc(shop.name)}, ${esc(shop.city)}</span></p></div>
      ${factList([["Measurements", measurements.label], ...optionRows(options)])}
      <p><a href="measurements.html?order=1">Change measurements</a><br><a href="customize.html">Change options</a></p>
      <div id="price" aria-live="polite"></div></aside></div>`;

  const $ = (id) => document.getElementById(id);
  const method = () => document.querySelector("[name=method]:checked").value;
  const checks = {
    address: (v) => method() === "pickup" || v.trim().length >= 8 ? "" : "Enter your house, street and area.",
    phone: (v) => /^03\d{2}-?\d{7}$/.test(v.trim()) ? "" : "Enter 11 numbers that start with 03. Example: 0300-1234567",
    readyBy: (v) => v >= minDay && v <= maxDay ? "" : `Choose ${dateText(minDay)} or later, within one year.`
  };
  const NAMES = { address: "your address", phone: "your mobile number", readyBy: "a date" };

  // HCI: error prevention - "Place order" works only when everything is filled in, and says what is missing
  function update() {
    $("address-fields").hidden = method() === "pickup";
    const left = Object.keys(checks).filter((id) => checks[id]($(id).value)).map((id) => NAMES[id]);
    if (!$("terms").checked) left.push("the tick box above");
    $("place").disabled = left.length > 0;
    $("todo").textContent = left.length ? `Still needed: ${left.join(", ")}.` : "";
    $("price").innerHTML = priceBox(orderPrice(design.basePrice, options, method()), options);
    saveDraft({ delivery: { method: method(), address: $("address").value, city: $("city").value, phone: $("phone").value, readyBy: $("readyBy").value } });
  }
  for (const id in checks) {
    $(id).addEventListener("blur", () => { if ($(id).value) setFieldError($(id), checks[id]($(id).value)); });
    $(id).addEventListener("input", () => { if (!checks[id]($(id).value)) setFieldError($(id), ""); });
  }
  $("form").addEventListener("input", update);
  update();

  $("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if ($("place").disabled) return;
    $("message").hidden = true;
    setBusy($("place"), true, "Placing order");
    const home = method() === "delivery";
    const digits = $("phone").value.trim().replace("-", "");
    try {
      const order = await placeOrder(profile, { designId: design.id, measurements, options, delivery: {
        method: method(), address: home ? $("address").value.trim() : null, city: home ? $("city").value : null,
        phone: digits.slice(0, 4) + "-" + digits.slice(4), readyBy: $("readyBy").value } });
      clearDraft();
      document.title = "Order placed | Darzi";
      content.innerHTML = `<div class="placed"><h1 tabindex="-1">Your order is placed</h1>
        <p>Order number <strong>${esc(order.orderNo)}</strong></p>
        <p>${esc(shop.name)} can see it now. ${options.fabricSource === "own" ? `Please take your fabric to the shop: ${esc(shop.address)}, ${esc(shop.city)}.` : "We will show you here when they start cutting."}</p>
        <div class="button-row gap"><a class="btn" href="track.html?id=${encodeURIComponent(order.id)}">Track order</a><a class="btn btn-outline" href="home.html">Back to home</a></div></div>`;
      window.scrollTo(0, 0);
      content.querySelector("h1").focus();
    } catch (error) {
      console.warn(error);
      setBusy($("place"), false);
      $("message").textContent = { "shop-full": FULL, "design-missing": "The shop has removed this design. Please choose another one." }[error.message]
        || "Your order was not placed. Check your internet connection and try again.";
      $("message").hidden = false;
    }
  });
});
