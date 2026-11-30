import { useLayoutEffect, useRef } from 'react';
import { ArrowUpRight, ShoppingBag, X } from 'lucide-react';
import { products } from '../data/products';
import type { Product } from '../types';
import { ProductIllustration } from './ProductIllustration';
import { formatCurrency } from '../../../lib/formatCurrency';
import { Link } from 'react-router-dom';
import { useCart } from '../../cart/context';
import { addItem } from '../../cart/cart';
import { flyToCart } from '../../cart/flyToCart';
import { ProductReviews } from '../../reviews/ProductReviews';
import { ProductChatLink } from '../../support/LiveChat';

type ProductDetailsProps = {
  product: Product | null;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
};

export function ProductDetails({ product, onClose, onSelectProduct }: ProductDetailsProps) {
  const { items, add } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!product || !dialog) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    contentRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    document.body.style.overflow = 'hidden';

    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [product]);

  if (!product) return null;
  const otherProducts = products.filter(({ id }) => id !== product.id);
  const relatedProducts = [
    ...otherProducts.filter(({ category }) => category === product.category),
    ...otherProducts.filter(({ category }) => category !== product.category),
  ].slice(0, 2);

  return (
    <dialog
      ref={dialogRef}
      className="product-dialog"
      aria-labelledby="product-dialog-title"
      aria-describedby="product-dialog-description"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button
        ref={closeRef}
        className="dialog-close"
        type="button"
        onClick={onClose}
        aria-label="Close product details"
      >
        <X size={22} aria-hidden="true" />
      </button>
      <div className="product-dialog-content" ref={contentRef}>
        <div className={`dialog-art tone-${product.tone}`}>
          <ProductIllustration
            name={product.name}
            tone={product.tone}
            variant={product.illustration}
          />
        </div>
        <div className="dialog-copy">
          <span className="eyebrow">{product.category} · Concept collection</span>
          <h2 id="product-dialog-title">{product.name}</h2>
          <p id="product-dialog-description">{product.description}</p>
          <div className="dialog-meta">
            <span>{product.format}</span>
            <strong>{formatCurrency(product.price)} CAD</strong>
          </div>
          <p className="dialog-note">
            Add this concept product to your cart, then try secure Stripe test checkout. Use test
            card details only; no real money is charged and no product is shipped. No tax or
            shipping is added.
          </p>
          <button
            className="button"
            type="button"
            onClick={() => {
              const art = dialogRef.current?.querySelector('.product-illustration') ?? null;
              add(product.id);
              flyToCart(art, () => {
                dialogRef.current?.close();
                onClose();
              });
            }}
            disabled={addItem(items, product.id) === items}
          >
            <ShoppingBag size={17} aria-hidden="true" /> Add to cart
          </button>
          <Link className="text-link dialog-cart-link" to="/cart" onClick={onClose}>
            View cart
          </Link>
          <div className="dialog-detail-links">
            <button
              className="text-link dialog-detail-link"
              type="button"
              onClick={() =>
                dialogRef.current?.querySelector<HTMLElement>('#product-reviews-heading')?.focus()
              }
            >
              Customer reviews
            </button>
            <ProductChatLink />
          </div>
        </div>
        {relatedProducts.length > 0 && (
          <section className="dialog-related" aria-labelledby="product-related-heading">
            <h3 id="product-related-heading">Related items</h3>
            <ul>
              {relatedProducts.map((related) => (
                <li key={related.id}>
                  <button
                    className={`dialog-related-item tone-${related.tone}`}
                    type="button"
                    onClick={() => onSelectProduct(related)}
                  >
                    <span>
                      <strong>{related.name}</strong>
                      <span className="dialog-related-price">
                        {formatCurrency(related.price)} CAD
                      </span>
                    </span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        <ProductReviews key={product.id} productId={product.id} />
      </div>
    </dialog>
  );
}
