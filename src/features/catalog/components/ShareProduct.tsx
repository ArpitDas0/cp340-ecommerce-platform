import { useId, useRef, useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import './share-product.css';

// Products open in a dialog, so share the existing public catalogue route.
// Keep this public even when demonstrating on localhost or a preview deployment.
const collectionUrl = 'https://mossandmind.vercel.app/collection';

export function ShareProduct({ productName }: { productName: string }) {
  const id = useId();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [manualCopy, setManualCopy] = useState(false);
  const [copyCount, setCopyCount] = useState(0);

  async function copyLink() {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setMessage('');
    setManualCopy(false);

    try {
      await navigator.clipboard.writeText(collectionUrl);
      setCopyCount((count) => count + 1);
      setMessage('Link copied');
    } catch {
      setManualCopy(true);
      setMessage('Could not copy automatically. Select the link below and copy it manually.');
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <div className="product-share">
      <button
        type="button"
        className="product-share-button"
        aria-label={`Share ${productName}`}
        aria-describedby={`${id}-status`}
        aria-disabled={pending}
        onClick={copyLink}
      >
        <Share2 size={16} aria-hidden="true" />
        {pending ? 'Copying…' : 'Share product'}
      </button>
      <p id={`${id}-status`} className="product-share-status" role="status" aria-atomic="true">
        {message === 'Link copied' ? (
          <span key={copyCount} className="product-share-confirmation">
            <Check size={20} className="product-share-check" aria-hidden="true" />
            {message}
          </span>
        ) : (
          message
        )}
      </p>
      {manualCopy && (
        <label className="product-share-manual" htmlFor={`${id}-link`}>
          Public collection link for {productName}
          <input
            id={`${id}-link`}
            type="text"
            value={collectionUrl}
            readOnly
            onFocus={(event) => event.currentTarget.select()}
          />
        </label>
      )}
    </div>
  );
}
