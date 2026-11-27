// Joins class names and skips empty values.
export function cn(...classes) {
  return classes.flat().filter(Boolean).join(" ");
}
