// Fabric, collar, cuffs, pockets and stitching. The price on the side changes with each choice.
import { getDesign } from "../db.js";
import { OPTION_GROUPS, EXTRA_PRICES, orderPrice, sizeTypeFor } from "../config.js";
import { getDraft, saveDraft } from "../draft.js";
import { openPage, orderStepper, priceBox, stateBox, photo, esc, rupees } from "../ui.js";

// Small line drawings of each choice. HCI: recognition rather than recall.
const draw = (paths) => `<svg viewBox="0 0 64 48" width="64" height="48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const BODY = '<path d="M4 46c2-14 8-20 18-24M60 46c-2-14-8-20-18-24"/>';
const SLEEVE = '<path d="M20 2 18 32M44 2l2 30"/>';
const FRONT = '<path d="M14 2 10 46M50 2l4 44M10 46h44M32 2v20"/>';
const DRAWINGS = {
  collar: {
    Band: draw(BODY + '<path d="M22 22c2-5 2-8 2-8 5 3 11 3 16 0 0 0 0 3 2 8-4 5-7 6-10 6s-6-1-10-6ZM32 28v18"/>'),
    Classic: draw(BODY + '<path d="M22 22l3-10c4 4 10 4 14 0l3 10M25 12l-7 12 10 6 4-8 4 8 10-6-7-12M32 22v24"/>'),
    Sherwani: draw(BODY + '<path d="M22 22c1-8 1-14 1-14 5 3 8 3 9 3s4 0 9-3c0 0 0 6 1 14M32 11v35M22 22c3 3 6 5 10 5s7-2 10-5M36 33h.01M36 40h.01M36 20h.01"/>')
  },
  cuffs: {
    Plain: draw(SLEEVE + '<path d="M18 32v10h28V32M18 38h28"/>'),
    Button: draw(SLEEVE + '<path d="M16 32h32v13H16zM38 32v13"/><circle cx="43" cy="38.500" r="1.500"/>'),
    "Kurta style": draw(SLEEVE + '<path d="M18 32l-3 13h34l-3-13M32 45V34"/>')
  },
  pockets: {
    None: draw(FRONT),
    Side: draw(FRONT + '<path d="M12.500 22c4 3 5 8 4 14M51.500 22c-4 3-5 8-4 14"/>'),
    Front: draw(FRONT + '<path d="M37 12h10v9l-5 3-5-3z"/>')
  }
};

openPage("customer", async (session, content) => {
  const draft = getDraft();
  const design = draft && await getDesign(draft.designId);
  const goBack = (text, href, label) => { content.innerHTML = `<h1>Customize</h1><div class="block">${stateBox(text, { href, text: label })}</div>`; };
  if (!design) return goBack("Choose a design first.", "designs.html", "Browse designs");
  if (draft.measurements?.sizeType !== sizeTypeFor(design)) return goBack("Add measurements first.", "measurements.html?order=1", "Add measurements");

  const fabrics = design.fabricOptions || [];
  const options = { fabricSource: "own", fabric: null, stitching: "standard", notes: "",
    ...Object.fromEntries(OPTION_GROUPS.map((g) => [g.key, g.choices[0]])), ...draft.options };
  const card = (group, value, title, note, drawing = "") => `<label class="option"><input type="radio" name="${group}" value="${esc(value)}" ${options[group] === value ? "checked" : ""}>
    ${drawing}<span><strong>${esc(title)}</strong>${note ? `<small>${esc(note)}</small>` : ""}</span></label>`;

  content.innerHTML = `${orderStepper(1)}<h1>Customize</h1>
    <div class="with-side"><form id="form">
      <fieldset class="group"><legend>Fabric</legend><div class="options two-up">
        ${card("fabricSource", "own", "I will provide the fabric", "Give it to the tailor at the shop")}
        ${card("fabricSource", "tailor", "Tailor provides the fabric", "+ " + rupees(EXTRA_PRICES.tailorFabric))}</div>
        ${fabrics.length ? `<div class="field gap" id="fabric-field"><label for="fabric">Which fabric?</label><select class="input" id="fabric">${fabrics.map((f) => `<option${f === options.fabric ? " selected" : ""}>${esc(f)}</option>`).join("")}</select></div>` : ""}</fieldset>
      ${OPTION_GROUPS.map((g) => `<fieldset class="group"><legend>${g.label}</legend><div class="options">${g.choices.map((c) => card(g.key, c, c, "", DRAWINGS[g.key][c])).join("")}</div></fieldset>`).join("")}
      <fieldset class="group"><legend>Stitching</legend><div class="options two-up">
        ${card("stitching", "standard", "Standard", "Strong machine stitching")}
        ${card("stitching", "premium", "Premium", `Extra finishing by hand, + ${rupees(EXTRA_PRICES.premiumStitching)}`)}</div></fieldset>
      <div class="field group"><label for="notes">Notes for the tailor (optional)</label>
        <textarea class="input" id="notes" rows="3" maxlength="300" aria-describedby="notes-count">${esc(options.notes)}</textarea>
        <p class="help" id="notes-count"></p></div>
      <div class="button-row"><a class="btn btn-outline" href="measurements.html?order=1">Back</a><button class="btn">Continue to checkout</button></div>
    </form>
    <aside class="side-box" aria-labelledby="price-title"><h2 id="price-title">Your price</h2>
      <div class="mini"><img src="${esc(photo(design.images[0], 160))}" alt="" width="64" height="80"><p><strong>${esc(design.title)}</strong><br><span class="muted">${esc(design.shopName)}<br>Measurements: ${esc(draft.measurements.label)}</span></p></div>
      <div id="price" aria-live="polite"></div></aside></div>`;

  const form = document.getElementById("form"), notes = document.getElementById("notes"), fabric = document.getElementById("fabric");
  function update() {
    for (const input of form.querySelectorAll("input:checked")) options[input.name] = input.value;
    const fromTailor = options.fabricSource === "tailor";
    if (fabric) document.getElementById("fabric-field").hidden = !fromTailor;
    options.fabric = fromTailor && fabric ? fabric.value : null;
    options.notes = notes.value.trim();
    document.getElementById("notes-count").textContent = `${300 - notes.value.length} letters left`;
    const html = priceBox(orderPrice(design.basePrice, options), options);
    const box = document.getElementById("price");
    if (box.dataset.shown !== html) { box.innerHTML = html; box.dataset.shown = html; }     // only speak when the price changes
    saveDraft({ options });
  }
  form.addEventListener("input", update);
  form.addEventListener("submit", (e) => { e.preventDefault(); update(); location.href = "checkout.html"; });
  update();
});
