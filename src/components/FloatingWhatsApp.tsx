import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export const FloatingWhatsApp: React.FC = () => {
  const { siteConfig } = useStore();
  const href = buildWhatsAppUrl(
    `Hello ${siteConfig.brandName}, I would like to inquire about placing a bespoke fashion or fabric order.`,
    siteConfig.whatsappNumberRaw
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Order On WhatsApp — Chat with ${siteConfig.brandName} on ${siteConfig.whatsappDisplay}`}
      className="group no-print fixed bottom-20 right-5 z-40 inline-flex items-center gap-2.5 px-4 sm:px-5 h-11 sm:h-12 bg-[#111111] hover:bg-[#C8A44D] text-white hover:text-[#111111] border border-[#C8A44D]/60 shadow-lg transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A44D] focus-visible:ring-offset-2"
    >
      <MessageCircle className="w-4 h-4 shrink-0 text-[#C8A44D] group-hover:text-[#111111]" />
      <span className="font-button text-xs font-semibold tracking-[0.06em] uppercase whitespace-nowrap">
        Order On WhatsApp
      </span>
    </a>
  );
};
