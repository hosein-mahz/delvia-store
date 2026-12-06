export function money(value: { toString(): string } | number | null | undefined) {
  if (value == null) return "۰ تومان";
  return `${Number(value.toString()).toLocaleString("fa-IR")} تومان`;
}

export function localDateTime(value?: Date | null) {
  if (!value) return "";
  const date = new Date(value.getTime() - value.getTimezoneOffset() * 60000);
  return date.toISOString().slice(0, 16);
}
