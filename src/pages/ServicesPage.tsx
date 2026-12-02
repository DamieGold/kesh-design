import React, { useState } from 'react';
import { ArrowRight, Check, ChevronDown, MessageCircle } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import { getPriceDisplay } from '../utils/pricing';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export const ServicesPage: React.FC = () => {
  const {
    services,
    siteConfig,
    allPortfolioItems,
    driveAssets,
    startOrderWithPrefill,
    openGalleryCategory,
  } = useStore();
  const [activeServiceId, setActiveServiceId] = useState<string>(services[0]?.id ?? '');
  const [openFaqKey, setOpenFaqKey] = useState<string | null>(null);

  const scrollToService = (id: string) => {
    setActiveServiceId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-white text-[#111111]">
      {/* Masthead */}
      <section className="bg-[#FAF7F2] border-b border-[#111111]/8 py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-6 kesh-hero-glide">
          <div className="max-w-3xl space-y-4">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="block h-[1px] w-10 bg-[#C8A44D] shrink-0 kesh-gold-rule"
              />
              <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
                {siteConfig.brandName} Atelier Services
              </p>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#111111] leading-tight">
              Bespoke Tailoring, Bridal Couture & Luxury Textile Services
            </h1>
            <p className="text-[15px] text-[#111111]/75 leading-relaxed">
              Every service is tailored to deliver confidence, comfort, and unmistakable
              polish—whether you visit our Ibadan studio or order from anywhere in Nigeria.
            </p>
          </div>

          {/* Interactive Service Quick-Jump Bar */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {services.map((service) => {
              const isSelected = activeServiceId === service.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => scrollToService(service.id)}
                  className={`px-4 py-2 font-button text-xs font-medium tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap border ${
                    isSelected
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#111111]/80 border-[#111111]/12 hover:border-[#C8A44D] hover:text-[#111111]'
                  }`}
                >
                  {service.title}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Detailed Service Sections */}
      <div>
        {services.map((service, index) => {
          const isCream = index % 2 === 1;
          const driveMatch = driveAssets.find((item) =>
            service.galleryCategories.includes(item.category)
          );
          const primaryImage = driveMatch?.imageUrl ?? service.imageUrl;
          const matchingLooks = allPortfolioItems.filter((item) =>
            service.galleryCategories.includes(item.category)
          );
          const distinctLooks = matchingLooks.filter((item) => item.imageUrl !== primaryImage);
          const relatedGallery = (
            distinctLooks.length >= 3 ? distinctLooks : matchingLooks
          ).slice(0, 3);
          const priceInfo = getPriceDisplay(service);

          return (
            <section
              key={service.id}
              id={service.id}
              className={`scroll-mt-24 py-20 border-b border-[#111111]/8 ${
                isCream ? 'bg-[#FAF7F2]' : 'bg-white'
              }`}
            >
              <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
                {/* Top Overview Split */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                  <div className="lg:col-span-5 space-y-4">
                    <div className="relative aspect-square border border-[#111111]/10 overflow-hidden bg-white group">
                      <ResilientImage
                        src={primaryImage}
                        alt={service.title}
                        eager={index === 0}
                        wrapperClassName="w-full h-full"
                        className={`w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.02] ${
                          index === 0 ? 'kesh-frame-settle' : ''
                        }`}
                        fallbackTitle={service.title}
                      />
                    </div>
                    {relatedGallery.length > 1 && (
                      <div className="grid grid-cols-3 gap-3">
                        {relatedGallery.map((look) => (
                          <button
                            key={look.id}
                            type="button"
                            onClick={() => openGalleryCategory(look.category)}
                            className="relative aspect-square border border-[#111111]/10 overflow-hidden bg-white cursor-pointer group"
                            title={`View ${look.title} in Gallery`}
                          >
                            <ResilientImage
                              src={look.imageUrl}
                              alt={look.title}
                              eager={index === 0}
                              wrapperClassName="w-full h-full"
                              className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                              fallbackTitle={look.title}
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-7 space-y-6">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-button tracking-[0.12em] uppercase text-[#111111]/60">
                      <span className="text-[#C8A44D] font-semibold">
                        {String(index + 1).padStart(2, '0')}.
                      </span>
                      <span>Typical Turnaround: {service.turnaround}</span>
                      <span aria-hidden="true" className="text-[#111111]/25">
                        ·
                      </span>
                      <span
                        className={
                          priceInfo.hasVisiblePrice
                            ? 'text-[#111111] font-semibold tabular-nums'
                            : 'text-[#9E7E38] font-medium'
                        }
                      >
                        {priceInfo.label}
                        {priceInfo.hasVisiblePrice && priceInfo.unit ? ` ${priceInfo.unit}` : ''}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#111111]">
                        {service.title}
                      </h2>
                      <p className="font-editorial italic text-xl text-[#111111]/80">
                        {service.tagline}
                      </p>
                    </div>

                    <p className="text-[15px] text-[#111111]/75 leading-[1.75]">
                      {service.overview}
                    </p>

                    {/* Benefits */}
                    <div className="space-y-3 pt-2">
                      <h3 className="font-button text-xs font-semibold tracking-[0.12em] uppercase text-[#C8A44D]">
                        Key Benefits
                      </h3>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {service.benefits.map((benefit) => (
                          <li
                            key={benefit}
                            className="flex items-start gap-2.5 text-sm text-[#111111]/80"
                          >
                            <Check className="w-4 h-4 text-[#C8A44D] shrink-0 mt-0.5" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Action Row */}
                    <div className="pt-3 flex flex-wrap items-center gap-3.5">
                      <a
                        href={buildWhatsAppUrl(
                          `Hello ${siteConfig.brandName}, I would like to book your ${service.title} service.`,
                          siteConfig.whatsappNumberRaw
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#C8A44D]" />
                        <span>
                          {priceInfo.hasVisiblePrice ? 'Inquire On WhatsApp' : 'Request Quote on WhatsApp'}
                        </span>
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          startOrderWithPrefill({
                            serviceType: service.orderServiceOption,
                          })
                        }
                        className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#111111]/25 hover:border-[#C8A44D] text-[#111111] hover:text-[#C8A44D] font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{priceInfo.hasVisiblePrice ? 'Order This Service' : 'Request Quote'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Process & Service FAQs */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-[#111111]/10">
                  <div className="lg:col-span-7 space-y-4">
                    <h3 className="font-button text-xs font-semibold tracking-[0.12em] uppercase text-[#C8A44D]">
                      Our Process
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {service.process.map((p, idx) => (
                        <div
                          key={p.step}
                          className="p-4 bg-white border border-[#111111]/8 space-y-1"
                        >
                          <p className="text-xs font-semibold text-[#111111]">
                            {String(idx + 1).padStart(2, '0')}. {p.step}
                          </p>
                          <p className="text-xs text-[#111111]/70 leading-relaxed">
                            {p.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                    <h3 className="font-button text-xs font-semibold tracking-[0.12em] uppercase text-[#C8A44D]">
                      Common Questions
                    </h3>
                    <div className="space-y-2.5">
                      {service.faqs.map((faq, idx) => {
                        const key = `${service.id}-${idx}`;
                        const isOpen = openFaqKey === key;
                        return (
                          <div
                            key={key}
                            className="bg-white border border-[#111111]/10"
                          >
                            <button
                              type="button"
                              onClick={() => setOpenFaqKey(isOpen ? null : key)}
                              aria-expanded={isOpen}
                              className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer"
                            >
                              <span className="text-xs sm:text-sm font-medium text-[#111111]">
                                {faq.question}
                              </span>
                              <ChevronDown
                                className={`w-4 h-4 text-[#C8A44D] shrink-0 transition-transform duration-200 ${
                                  isOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                            {isOpen && (
                              <div className="px-4 pb-4 text-xs sm:text-[13px] text-[#111111]/70 leading-relaxed border-t border-[#111111]/6 pt-3">
                                {faq.answer}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
