// Checks shared by the forms, with the same messages as the website (website/js/forms.js).
// HCI: error prevention - every message says how to fix the problem.
import { useEffect, useRef, useState } from "react";
import { BackHandler, Image } from "react-native";
import { askUser } from "../components/Messages";
import { goBack } from "../components/Screen";

export const checkEmail = (v) => !v.trim() ? "Enter your email."
  : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "This email does not look right. Example: name@gmail.com";
export const checkNewPassword = (v) => v.length >= 8 ? "" : "Your password needs at least 8 characters.";
export const checkPhone = (v) => /^03\d{2}-?\d{7}$/.test(v.trim()) ? "" : "Enter 11 numbers that start with 03. Example: 0300-1234567";
export const cleanPhone = (v) => v.trim().replace("-", "").replace(/^(\d{4})/, "$1-");
export const atLeast = (length, message) => (v) => v.trim().length >= length ? "" : message;
export const numberBetween = (min, max, message) => (v) => /^\d+$/.test(v.trim()) && Number(v) >= min && Number(v) <= max ? "" : message;
export const checkPrice = numberBetween(100, 500000, "Enter a price from 100 to 500,000, numbers only.");
export const checkTypes = (list) => list.length ? "" : "Choose at least one.";
export const NO_PHOTO = "This link does not open a photo. Press and hold the photo, open it in a new tab, then copy the link from the top.";

// One form: its values, its messages and whether something was changed.
// checks is { fieldName: (value, allValues) => message or "" }
export function useForm(start, checks) {
  const [values, setValues] = useState(start);
  const [errors, setErrors] = useState({});
  const [changed, setChanged] = useState(false);
  const checkOne = (name, value = values[name]) => checks[name]?.(value, values) || "";
  const setError = (name, message) => setErrors((old) => ({ ...old, [name]: message }));
  const set = (name, value) => {
    setValues((old) => ({ ...old, [name]: value }));
    setChanged(true);
    if (errors[name]) setError(name, checkOne(name, value));           // the message goes away as soon as it is right
  };
  const field = (name) => ({ value: values[name], error: errors[name], onChangeText: (v) => set(name, v),
    onBlur: () => { if (values[name]) setError(name, checkOne(name)); } });
  const checkAll = (names = Object.keys(checks)) => {
    const found = Object.fromEntries(names.map((name) => [name, checkOne(name)]));
    setErrors((old) => ({ ...old, ...found }));
    return !Object.values(found).some(Boolean);
  };
  return { values, errors, changed, set, setError, field, checkAll };
}

// Back on a screen with a form. HCI: error prevention - do not lose typed text without asking.
export function useCarefulBack(changed, busy, leave = goBack) {
  const back = useRef(null);
  useEffect(() => {
    back.current = async () => {
      if (busy) return;
      if (changed && !await askUser({ title: "Leave without saving?", text: "Your changes will be lost.", yes: "Leave", no: "Stay" })) return;
      leave();
    };
  });
  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", () => { back.current(); return true; });
    return () => listener.remove();
  }, []);
  return () => back.current();
}

// True when the link really opens a photo
export function photoOpens(url) {
  if (!/^https:\/\/\S+$/.test(url)) return Promise.resolve(false);
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), 15000);
    const done = (ok) => { clearTimeout(timer); resolve(ok); };
    Image.getSize(url, (width) => done(width > 0), () => done(false));
  });
}
