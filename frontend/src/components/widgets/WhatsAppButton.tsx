import { whatsappLink } from '@/lib/whatsapp';
import type { WhatsAppSettings } from '@/lib/whatsapp';

export function WhatsAppButton(settings: WhatsAppSettings) {
  const href = whatsappLink(settings);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      className="whatsapp-link pointer-events-auto inline-flex h-14 min-w-14 shrink-0 items-center justify-center gap-2 rounded-full text-base font-semibold shadow-lg motion-safe:transition-transform motion-safe:hover:-translate-y-1 motion-safe:active:scale-95 sm:pr-5 sm:pl-3.5"
    >
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true" fill="currentColor">
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
          d="M5.2 22.6a12.7 12.7 0 1 1 4.5 4.4l-6.5 1.8 2-6.2Z"
        />
        <path d="M11 8.9c-.5 0-1 .2-1.4.7-.7.8-1.2 1.7-1.2 3 0 1.7 1.2 3.6 2.8 5.5 2 2.4 4.5 4.2 7.6 5.1 1.4.4 2.4.1 3.3-.5 1-.7 1.5-1.8 1.4-2.8 0-.3-.3-.5-.7-.7l-3.2-1.5c-.5-.2-.8-.1-1.1.3l-1.3 1.5c-.2.2-.5.3-.9.1a12.1 12.1 0 0 1-4.1-3.8c-.2-.4-.2-.6.1-.9l1-1.3c.3-.4.3-.7.1-1.1l-1.3-3c-.2-.5-.5-.6-1.1-.6Z" />
      </svg>
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
