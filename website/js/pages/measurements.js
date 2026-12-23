// Measurements. Two uses:
//   measurements.html?order=1  part of an order: pick saved measurements or add new ones, then go to Customize
//   measurements.html          see, change and delete saved measurements
// The part after # in the address says which step is open, so the browser's Back button works.
import { getDesign, getMeasurementProfiles, saveMeasurementProfile, deleteMeasurementProfile } from "../db.js";
import { MEASUREMENT_FIELDS, sizeTypeFor } from "../config.js";
import { getDraft, saveDraft } from "../draft.js";
import { toUnit, toInches, rangeOf, checkValue, nextMissing, sizeTable } from "../measure.js";
import { openPage, orderStepper, stateBox, askUser, setBusy, setFieldError, toast, toastOnNextPage, esc } from "../ui.js";

const ordering = new URLSearchParams(location.search).get("order") === "1";
// Unfinished measurements stay in this tab, so a refresh does not lose them
const KEY = ordering ? "darzi-measuring-order" : "darzi-measuring";
let entry = null;
try { entry = JSON.parse(sessionStorage.getItem(KEY)); } catch { /* start again */ }
const keep = (changes) => { entry = { ...entry, ...changes }; sessionStorage.setItem(KEY, JSON.stringify(entry)); };
const forget = () => { entry = null; sessionStorage.removeItem(KEY); };

openPage("customer", async ({ profile: me }, content) => {
  let design = null;
  if (ordering) {
    const draft = getDraft();
    design = draft && await getDesign(draft.designId);
    if (!design) {
      content.innerHTML = `<h1>Measurements</h1><div class="block">${stateBox("Choose a design first. Then add measurements.", { href: "designs.html", text: "Browse designs" })}</div>`;
      return;
    }
    if (entry && entry.sizeType !== sizeTypeFor(design)) forget();
  }
  let profiles = await getMeasurementProfiles(me.id);
  content.innerHTML = `${ordering ? orderStepper(0) : ""}<h1>Measurements</h1>
    ${ordering ? `<p class="muted">For: ${esc(design.title)}, ${esc(design.shopName)}</p>` : ""}<div id="step"></div>`;
  const step = document.getElementById("step");
  const find = (selector) => step.querySelector(selector);

  const begin = (start) => { forget(); keep({ values: {}, unit: "in", ...start }); location.hash = MEASUREMENT_FIELDS[0].image; };
  const edit = (p) => {
    keep({ sizeType: p.sizeType, unit: "in", id: p.id, label: p.label, values: Object.fromEntries(MEASUREMENT_FIELDS.map((f) => [f.key, p[f.key]])) });
    location.hash = "review";
  };
  function useForOrder(values, label) {
    saveDraft({ measurements: { label, sizeType: sizeTypeFor(design), ...values } });
    forget();
    location.href = "customize.html";
  }

  /* ---------- First screen: saved measurements ---------- */
  function showList() {
    const list = ordering ? profiles.filter((p) => p.sizeType === sizeTypeFor(design)) : profiles;
    const child = ordering && sizeTypeFor(design) === "kids";
    step.innerHTML = `
      ${entry?.values && nextMissing(entry.values) && Object.keys(entry.values).length ? `<p class="notice">You have unfinished measurements. <button type="button" class="link-btn" id="continue">Continue</button></p>` : ""}
      ${list.length ? `<h2 class="sub">Saved measurements</h2><ul class="profile-list">${list.map((p) => `<li>
          <div><h3>${esc(p.label)}</h3><p class="muted">${p.sizeType === "kids" ? "Child" : "Adult"}. Chest ${toUnit(p.chest, "in")} in, waist ${toUnit(p.waist, "in")} in, shirt length ${toUnit(p.shirtLength, "in")} in</p></div>
          <div class="button-row">${ordering ? `<button type="button" class="btn" data-use="${esc(p.id)}">Use these<span class="visually-hidden">: ${esc(p.label)}</span></button>` : ""}
            <button type="button" class="btn btn-outline" data-change="${esc(p.id)}">Change<span class="visually-hidden"> ${esc(p.label)}</span></button>
            ${ordering ? "" : `<button type="button" class="btn btn-outline" data-delete="${esc(p.id)}">Delete<span class="visually-hidden"> ${esc(p.label)}</span></button>`}</div></li>`).join("")}</ul>`
        : `<p class="gap">${profiles.length && ordering ? `You have no saved measurements for ${child ? "a child" : "an adult"} yet.` : "You have no saved measurements yet."}</p>`}
      <h2 class="sub">New measurements</h2>
      <p>There are 9 short steps. A picture shows where to measure each time. You need a soft measuring tape.</p>
      <div class="button-row gap">${ordering ? `<button type="button" class="btn ${list.length ? "btn-outline" : ""}" data-new="${sizeTypeFor(design)}">Add new measurements</button>`
        : `<button type="button" class="btn" data-new="adult">For an adult</button><button type="button" class="btn btn-outline" data-new="kids">For a child</button>`}</div>`;
    const byId = (id) => profiles.find((p) => p.id === id);
    find("#continue")?.addEventListener("click", () => { location.hash = nextMissing(entry.values).image; });
    step.querySelectorAll("[data-new]").forEach((b) => b.addEventListener("click", () => begin({ sizeType: b.dataset.new })));
    step.querySelectorAll("[data-change]").forEach((b) => b.addEventListener("click", () => edit(byId(b.dataset.change))));
    step.querySelectorAll("[data-use]").forEach((b) => b.addEventListener("click", () => {
      const p = byId(b.dataset.use);
      useForOrder(Object.fromEntries(MEASUREMENT_FIELDS.map((f) => [f.key, p[f.key]])), p.label);
    }));
    step.querySelectorAll("[data-delete]").forEach((b) => b.addEventListener("click", async () => {
      const p = byId(b.dataset.delete);
      if (await askUser({ title: `Delete "${p.label}"?`, text: "These saved measurements will be removed. Orders you already placed keep their own copy.", yes: "Delete", no: "Keep" }) !== "yes") return;
      setBusy(b, true, "Deleting");
      try { await deleteMeasurementProfile(me.id, p.id); profiles = profiles.filter((x) => x !== p); showList(); toast("Measurements deleted"); }
      catch { setBusy(b, false); toast("We could not delete this. Please try again.", "error"); }
    }));
  }

  /* ---------- One measurement per step ---------- */
  // HCI: Miller's law - nine numbers are split into small steps. The picture means nothing has to be remembered.
  function showField(index) {
    const f = MEASUREMENT_FIELDS[index], last = MEASUREMENT_FIELDS.length - 1;
    const { sizeType, unit, values } = entry;
    const [min, max] = rangeOf(f, sizeType, unit);
    const complete = !nextMissing(values);
    step.innerHTML = `
      <p class="step-count" id="count">Step ${index + 1} of ${last + 1}</p>
      <progress class="progress" value="${index + 1}" max="${last + 1}" aria-labelledby="count"></progress>
      <form class="measure" novalidate>
        <img src="assets/illustrations/${f.image}.svg" alt="Drawing with a dashed line that shows where to measure: ${f.help.toLowerCase()}">
        <div><h2>${f.label}</h2><p>${f.help}.</p>
          <fieldset class="unit"><legend class="visually-hidden">Unit</legend>
            ${[["in", "Inches"], ["cm", "Centimetres"]].map(([u, text]) => `<label class="chip"><input type="radio" name="unit" value="${u}" ${u === unit ? "checked" : ""}>${text}</label>`).join("")}</fieldset>
          <div class="field"><label for="value">${f.label} in ${unit === "cm" ? "centimetres" : "inches"}</label>
            <input class="input" id="value" type="number" inputmode="decimal" step="any" min="${min}" max="${max}" value="${values[f.key] ? toUnit(values[f.key], unit) : ""}" aria-describedby="value-help value-error">
            <p class="help" id="value-help">Usual range: ${min} to ${max} ${unit}</p><p class="field-error" id="value-error" role="alert"></p></div>
          <div class="button-row"><button type="button" class="btn btn-outline" id="back">Back</button>
            <button class="btn">${complete ? "Save and review" : index === last ? "Review" : "Next"}</button></div></div>
      </form>`;
    const input = find("#value");
    input.focus();
    input.select();
    input.addEventListener("input", () => setFieldError(input, ""));
    step.querySelectorAll("[name=unit]").forEach((radio) => radio.addEventListener("change", () => {
      // keep what was typed, in the new unit
      if (input.value) keep({ values: { ...values, [f.key]: toInches(Number(input.value), unit) } });
      const typed = { ...entry.values };
      keep({ unit: radio.value });
      showField(index);
      if (checkValue(f, String(toUnit(typed[f.key] || 0, radio.value)), sizeType, radio.value)) keep({ values: { ...typed, [f.key]: undefined } });
      find(`[name=unit][value=${radio.value}]`).focus();
    }));
    find("#back").addEventListener("click", () => { location.hash = complete ? "review" : index ? MEASUREMENT_FIELDS[index - 1].image : "list"; });
    find("form").addEventListener("submit", (e) => {        // pressing Enter does the same as Next
      e.preventDefault();
      const problem = checkValue(f, input.value.trim(), sizeType, unit);
      setFieldError(input, problem);
      if (problem) return input.focus();
      keep({ values: { ...entry.values, [f.key]: toInches(Number(input.value), unit) } });
      const missing = nextMissing(entry.values);
      location.hash = complete || !missing ? "review" : (MEASUREMENT_FIELDS[index + 1] || missing).image;
    });
  }

  /* ---------- Check everything ---------- */
  function showReview() {
    const { values, unit, id, label } = entry;
    step.innerHTML = `<h2 class="sub" tabindex="-1">Check your measurements</h2>${sizeTable(values, unit, true)}
      <form novalidate class="review-form">
        ${ordering ? `<label class="check"><input type="checkbox" id="save" checked> Save these for next time</label>` : ""}
        <div class="field" id="name-field"><label for="name">Whose measurements are these?</label>
          <input class="input" id="name" maxlength="30" value="${esc(label || "")}" autocomplete="off" aria-describedby="name-help name-error">
          <p class="help" id="name-help">For example Me, Abbu or Sara</p><p class="field-error" id="name-error" role="alert"></p></div>
        <div class="button-row"><button type="button" class="btn btn-outline" id="back">${ordering ? "Back" : "Cancel"}</button>
          <button class="btn" id="done">${ordering ? "Continue" : "Save"}</button></div>
      </form>`;
    find("h2").focus();
    const name = find("#name"), save = find("#save");
    save?.addEventListener("change", () => { find("#name-field").hidden = !save.checked; });
    name.addEventListener("input", () => { setFieldError(name, ""); keep({ label: name.value }); });
    find("#back").addEventListener("click", () => { if (!ordering) forget(); location.hash = "list"; });
    find("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const clean = name.value.trim();
      const saving = !save || save.checked;
      if (saving && !clean) { setFieldError(name, "Enter a name so you can find these again."); return name.focus(); }
      const sizeType = entry.sizeType;
      if (saving) {
        setBusy(find("#done"), true, "Saving");
        try { await saveMeasurementProfile(me.id, { label: clean, sizeType, ...values }, id); }
        catch { setBusy(find("#done"), false); return toast("We could not save. Check your internet and try again.", "error"); }
      }
      if (ordering) { if (saving) toastOnNextPage("Measurements saved"); return useForOrder(values, clean || "Not named"); }
      forget();
      profiles = await getMeasurementProfiles(me.id).catch(() => profiles);
      location.hash = "list";
      toast("Measurements saved");
    });
  }

  function route() {
    const hash = location.hash.slice(1);
    const index = MEASUREMENT_FIELDS.findIndex((f) => f.image === hash);
    if (!entry?.values || (index < 0 && hash !== "review")) return showList();
    const missing = nextMissing(entry.values);
    if (hash === "review") return missing ? location.replace("#" + missing.image) : showReview();
    // cannot jump over a step that is not filled in yet
    if (missing && index > MEASUREMENT_FIELDS.indexOf(missing)) return location.replace("#" + missing.image);
    showField(index);
  }
  window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });
  route();
});
