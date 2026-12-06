export function productImage(imagesJson: unknown): string | null {
  if (Array.isArray(imagesJson)) {
    const first: unknown = imagesJson[0];
    if (typeof first === "string") return first;
    if (first && typeof first === "object" && "url" in first && typeof first.url === "string") return first.url;
  }
  if (imagesJson && typeof imagesJson === "object" && "url" in imagesJson && typeof imagesJson.url === "string") return imagesJson.url;
  return null;
}

export function toman(value: { toString(): string } | number | null | undefined) {
  if (value == null) return "قیمت نامشخص";
  return `${Number(value.toString()).toLocaleString("fa-IR")} تومان`;
}

export function jsonLd(value: unknown) {
  return { __html: JSON.stringify(value).replace(/</g, "\\u003c") };
}
