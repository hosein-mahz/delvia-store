"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";

export function CartLink() {
  const { itemCount } = useCart();
  return <Link className="icon-link cart-icon-link" href="/cart" aria-label={`سبد خرید، ${itemCount} قلم`}>
    <span aria-hidden="true">♧</span>
    {itemCount > 0 && <span className="cart-count" aria-label={`${itemCount} قلم`}>{itemCount > 99 ? "۹۹+" : itemCount.toLocaleString("fa-IR")}</span>}
  </Link>;
}
