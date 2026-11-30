import { useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const configuredId = import.meta.env.VITE_TAWK_CHAT_ID?.trim();
const chatId = /^[a-f\d]{24}\/[a-z\d_-]+$/i.test(configuredId ?? '') ? configuredId : undefined;

type TawkWindow = Window & {
  Tawk_API?: {
    onLoad?: () => void;
    showWidget?: () => void;
    hideWidget?: () => void;
  };
  Tawk_LoadStart?: Date;
};

export function LiveChat() {
  const { pathname } = useLocation();
  const showChat = pathname === '/' || pathname === '/collection';

  useEffect(() => {
    if (!chatId) return;

    const tawk = window as TawkWindow;
    const updateVisibility = () => {
      if (showChat) tawk.Tawk_API?.showWidget?.();
      else tawk.Tawk_API?.hideWidget?.();
    };

    // Keep a single widget and conversation across client-side navigation and Strict Mode.
    if (document.getElementById('tawk-live-chat')) {
      if (tawk.Tawk_API) tawk.Tawk_API.onLoad = updateVisibility;
      updateVisibility();
      return;
    }
    if (!showChat) return;

    tawk.Tawk_API ??= {};
    tawk.Tawk_API.onLoad = updateVisibility;
    tawk.Tawk_LoadStart = new Date();
    const script = document.createElement('script');
    script.id = 'tawk-live-chat';
    script.async = true;
    script.src = `https://embed.tawk.to/${chatId}`;
    script.crossOrigin = 'anonymous';
    document.body.append(script);
  }, [showChat]);

  return null;
}

export function ProductChatLink() {
  if (!chatId) return null;

  // The floating widget is outside the native product dialog's top layer.
  return (
    <a
      className="text-link dialog-detail-link"
      href={`https://tawk.to/chat/${chatId}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Live chat (opens in a new tab)"
    >
      <MessageCircle size={16} aria-hidden="true" />
      Live chat
    </a>
  );
}
