"use client";

import { useState } from "react";
import { useCart } from "@/components/cart-provider";

export function AddToCartButton({ productId, name, price, image, vertical, stock, className = "add-button" }: {
  productId: string;
  name: string;
  price: number;
  image: string | null;
  vertical: string;
  stock: number;
  className?: string;
}) {
  const { addItem } = useCart();
  const [message, setMessage] = useState("");
  const [added, setAdded] = useState(false);
  function add() {
    const error = addItem({ productId, name, price, image, vertical }, stock);
    setAdded(!error);
    setMessage(error || "به سبد اضافه شد.");
    window.setTimeout(() => { setMessage(""); setAdded(false); }, 2600);
  }
  return <div className="add-to-cart-wrap">
    <button type="button" className={className} onClick={add} disabled={stock < 1} aria-label={`افزودن ${name} به سبد خرید`}>
      {stock < 1 ? "ناموجود" : added ? "به سبد اضافه شد" : "افزودن به سبد"} <span aria-hidden="true">{stock < 1 ? "×" : added ? "✓" : "＋"}</span>
    </button>
    <span className={`cart-feedback${message && !added ? " cart-feedback-error" : ""}`} role="status" aria-live="polite">{message}</span>
  </div>;
}
