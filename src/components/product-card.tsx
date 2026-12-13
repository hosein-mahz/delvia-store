import Link from "next/link";
import Image from "next/image";
import { productImage, toman } from "@/lib/format";
import { AddToCartButton } from "@/components/add-to-cart-button";

type CardProduct = {
  id: string;
  slug: string;
  vertical: string;
  stock: number;
  faName: string;
  enName: string;
  price: { toString(): string } | number;
  compareAtPrice?: { toString(): string } | number | null;
  imagesJson: unknown;
  category: { slug: string; faName: string };
};

export function ProductCard({ product }: { product: CardProduct }) {
  const image = productImage(product.imagesJson);
  return (
    <article className="product-card">
      <Link href={`/${product.vertical}/${product.category.slug}/${product.slug}`} className="product-card-link">
        <div className={`product-visual${image ? " has-image" : ""}`}>
          {image ? <Image src={image} alt={product.faName} fill unoptimized sizes="(max-width: 760px) 46vw, (max-width: 1024px) 30vw, 18rem" style={{ objectFit: "cover" }} /> : <span className="product-orb" aria-hidden="true">✳</span>}
          <span className="product-tag">انتخاب دلویا</span>
        </div>
        <div className="product-card-copy"><span className="product-en">{product.enName}</span><h3>{product.faName}</h3><div className="product-prices">{product.compareAtPrice != null && <del>{toman(product.compareAtPrice)}</del>}<strong>{toman(product.price)}</strong></div></div>
      </Link>
      <AddToCartButton productId={product.id} name={product.faName} price={Number(product.price.toString())} image={image} vertical={product.vertical} stock={product.stock} />
    </article>
  );
}
