// Checks and small helpers shared by the forms (login, shop registration, designs, shop profile).
// HCI: error prevention - every message says how to fix the problem.
import { setFieldError } from "./ui.js";

const $ = (id) => document.getElementById(id);
export const checkEmail = (v) => !v.trim() ? "Enter your email."
  : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "This email does not look right. Example: name@gmail.com";
export const checkPassword = (v) => v.length >= 8 ? "" : "Your password needs at least 8 characters.";
export const checkPhone = (v) => /^03\d{2}-?\d{7}$/.test(v.trim()) ? "" : "Enter 11 numbers that start with 03. Example: 0300-1234567";
export const cleanPhone = (v) => v.trim().replace("-", "").replace(/^(\d{4})/, "$1-");
export const atLeast = (length, message) => (v) => v.trim().length >= length ? "" : message;
export const numberBetween = (min, max, message) => (v) => /^\d+$/.test(v.trim()) && Number(v) >= min && Number(v) <= max ? "" : message;

// Shows each message when the user leaves a field, and removes it as soon as the field is right.
// `checks` is { fieldId: (value) => message or "" }. Gives back two functions:
//   check(id) for one field, checkAll(ids) for many (it also moves to the first wrong field).
export function watchFields(checks) {
  const check = (id) => {
    const message = checks[id]($(id).value);
    setFieldError($(id), message);
    return !message;
  };
  // A new message would push the button down while it is being pressed, and the press would miss.
  // So while the button is pressed we wait: submitting checks every field anyway.
  let pressing = false;
  document.querySelectorAll("[type=submit]").forEach((b) => b.addEventListener("pointerdown", () => { pressing = true; }));
  ["pointerup", "pointercancel"].forEach((name) => window.addEventListener(name, () => { pressing = false; }));
  for (const id in checks) {
    $(id).addEventListener("blur", () => { if ($(id).value && !pressing) check(id); });
    $(id).addEventListener("input", () => { if ($(id).hasAttribute("aria-invalid")) check(id); });
  }
  const checkAll = (ids = Object.keys(checks)) => {
    const bad = ids.filter((id) => !check(id));
    if (bad.length) $(bad[0]).focus();
    return !bad.length;
  };
  return { check, checkAll };
}

// "Show" buttons and the strength hint under a new password
export function setupPasswords(onChange) {
  $("password").addEventListener("input", () => {
    const v = $("password").value;
    const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(v)).length;
    $("password-help").textContent = v.length < 8 ? "Use at least 8 characters."
      : v.length >= 12 && kinds >= 3 ? "Strong password." : kinds >= 2 ? "Good password." : "Weak password. Add numbers or capital letters.";
    onChange();
  });
  document.querySelectorAll(".password-toggle").forEach((button) => button.addEventListener("click", () => {
    const input = button.previousElementSibling;
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.textContent = show ? "Hide" : "Show";
    button.setAttribute("aria-label", show ? "Hide password" : "Show password");
  }));
}

// True when the link really opens a photo
export function photoOpens(url) {
  return new Promise((resolve) => {
    if (!/^https:\/\/\S+$/.test(url)) return resolve(false);
    const img = new Image();
    const timer = setTimeout(() => resolve(false), 15000);
    img.onload = () => { clearTimeout(timer); resolve(img.naturalWidth > 0); };
    img.onerror = () => { clearTimeout(timer); resolve(false); };
    img.src = url;
  });
}
