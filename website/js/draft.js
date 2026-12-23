// The order being made. It is kept in this browser tab until the order is placed,
// so going back or refreshing the page does not lose anything.
const KEY = "darzi-order";
export function getDraft() {
  try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; }
}
export function saveDraft(changes) {
  sessionStorage.setItem(KEY, JSON.stringify({ ...getDraft(), ...changes }));
}
// Choosing a different design starts a new order
export function startDraft(designId) {
  if (getDraft()?.designId !== designId) sessionStorage.setItem(KEY, JSON.stringify({ designId }));
}
export function clearDraft() { sessionStorage.removeItem(KEY); }
