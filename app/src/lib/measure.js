// Working with measurements: units and checks. Everything is stored in inches. Same rules as website/js/measure.js.
import { MEASUREMENT_FIELDS } from "./config";

const CM = 2.54;
export const toUnit = (inches, unit) => unit === "cm" ? Math.round(inches * CM * 10) / 10 : Math.round(inches * 100) / 100;
export const toInches = (value, unit) => Math.round((unit === "cm" ? value / CM : value) * 100) / 100;
export function rangeOf(field, sizeType, unit) {
  const [min, max] = field[sizeType];
  return unit === "cm" ? [Math.ceil(min * CM), Math.floor(max * CM)] : [min, max];
}
// HCI: error prevention - gives a plain message when a value cannot be right, or "" when it is fine
export function checkValue(field, text, sizeType, unit) {
  const [min, max] = rangeOf(field, sizeType, unit);
  const value = Number(text);
  if (text === "" || Number.isNaN(value)) return `Enter a number, for example ${Math.round((min + max) / 2)}.`;
  if (value < min || value > max)
    return `${field.label} is usually ${min} to ${max} ${unit === "cm" ? "cm" : "inches"}${sizeType === "kids" ? " for children" : ""}. Please measure again.`;
  return "";
}
export const nextMissing = (values) => MEASUREMENT_FIELDS.find((f) => !(values[f.key] > 0));
