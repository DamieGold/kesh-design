import React from 'react';
import {
  ArrowRight,
  Briefcase,
  Check,
  Compass,
  Crown,
  Heart,
  Layers,
  MessageCircle,
  Ruler,
  Scissors,
  Sparkles,
  Star,
} from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import {
  FEATURED_COLLECTIONS,
  HOW_IT_WORKS_STEPS,
  TESTIMONIALS,
  TRUST_BAR_ITEMS,
  WHY_CHOOSE_ITEMS,
} from '../data/keshData';
import type { ServiceItem } from '../types';
import { getPriceDisplay } from '../utils/pricing';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const SERVICE_ICONS: Record<ServiceItem['iconName'], React.ReactNode> = {
  Scissors: <Scissors className="w-4 h-4" />,
  Briefcase: <Briefcase className="w-4 h-4" />,
  Crown: <Crown className="w-4 h-4" />,
  Heart: <Heart className="w-4 h-4" />,
  Sparkles: <Sparkles className="w-4 h-4" />,
  Compass: <Compass className="w-4 h-4" />,
  Ruler: <Ruler className="w-4 h-4" />,
  Layers: <Layers className="w-4 h-4" />,
};

export const HomePage: React.FC = () => {
  const {
    navigate,
    navigateTarget,
    openGalleryCategory,
    heroImageUrl,
    driveAssets,
    startOrderWithPrefill,
    siteConfig,
    services,
  } = useStore();

  const resolveCollectionImage = (category: string, fallback: string) => {
    const match = driveAssets.find((item) => item.category === category);
    return match?.imageUrl ?? fallback;
  };

  const handleDynamicCta = (target: string, fallbackMessage: string) => {
    const clean = target.trim().toLowerCase();
    if (!clean || clean === 'whatsapp') {
      const url = buildWhatsAppUrl(fallbackMessage, siteConfig.whatsappNumberRaw);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.click();
      return;
    }
    navigateTarget(target);
  };

  return (
    <div className="bg-white text-[#111111]">
      {/* 1. HERO SECTION */}
      <section className="bg-white border-b border-[#111111]/8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6 kesh-hero-glide">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="block h-[1px] w-10 bg-[#C8A44D] shrink-0 kesh-gold-rule"
                />
                <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
                  {siteConfig.heroEyebrow}
                </p>
              </div>

              <h1 className="font-display text-[clamp(2.35rem,4.2vw,3.85rem)] leading-[1.08] font-medium tracking-tight text-[#111111]">
                {siteConfig.heroTitle}
              </h1>

              <p className="text-[15px] sm:text-base text-[#111111]/75 leading-[1.7] max-w-xl">
                {siteConfig.heroSubtitle}
              </p>

              {/* Primary + Refined Secondary Actions */}
              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() =>
                    handleDynamicCta(
                      siteConfig.heroPrimaryCtaTarget,
                      `Hello ${siteConfig.brandName}, I would like to book a consultation.`
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.1em] uppercase transition-colors duration-200 cursor-pointer whitespace-nowrap"
                >
                  <span>{siteConfig.heroPrimaryCtaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {siteConfig.heroSecondaryCtaTarget.trim().toLowerCase() === 'whatsapp' ||
                !siteConfig.heroSecondaryCtaTarget.trim() ? (
                  <a
                    href={buildWhatsAppUrl(
                      `Hello ${siteConfig.brandName}, I would like to book a consultation or place a bespoke order.`,
                      siteConfig.whatsappNumberRaw
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#111111]/25 hover:border-[#C8A44D] text-[#111111] hover:text-[#C8A44D] font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors duration-200 whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#C8A44D]" />
                    <span>{siteConfig.heroSecondaryCtaLabel}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      handleDynamicCta(
                        siteConfig.heroSecondaryCtaTarget,
                        `Hello ${siteConfig.brandName}, I would like to book a consultation or place a bespoke order.`
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#111111]/25 hover:border-[#C8A44D] text-[#111111] hover:text-[#C8A44D] font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors duration-200 cursor-pointer whitespace-nowrap"
                  >
                    <span>{siteConfig.heroSecondaryCtaLabel}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    handleDynamicCta(
                      siteConfig.heroTertiaryCtaTarget,
                      `Hello ${siteConfig.brandName}, I would like to explore your lookbook.`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-2 py-2.5 font-button text-xs font-semibold tracking-[0.08em] uppercase text-[#111111]/75 hover:text-[#C8A44D] border-b border-transparent hover:border-[#C8A44D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{siteConfig.heroTertiaryCtaLabel}</span>
                </button>
              </div>
            </div>

            {/* Luxury Editorial Portrait Frame */}
            <div className="lg:col-span-6 flex">
              <div className="group relative w-full min-h-[420px] sm:min-h-[520px] lg:min-h-[580px] border border-[#111111]/10 bg-[#FAF7F2] overflow-hidden">
                <ResilientImage
                  src={heroImageUrl}
                  alt={`${siteConfig.brandName} bespoke couture editorial showcase`}
                  eager
                  wrapperClassName="w-full h-full"
                  className="w-full h-full object-cover object-top kesh-frame-settle transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                  fallbackTitle={`${siteConfig.brandName} Couture`}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111111]/75 via-[#111111]/25 to-transparent p-6 sm:p-8">
                  <p className="font-editorial italic text-lg sm:text-xl text-white">
                    {siteConfig.heroCaptionTitle}
                  </p>
                  <p className="text-xs text-white/80 font-button tracking-[0.08em] uppercase mt-1">
                    {siteConfig.heroCaptionSubtitle}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST BAR (Full-width row below hero split) */}
      <section aria-label={`${siteConfig.brandName} Trust Guarantees`} className="bg-[#FAF7F2] border-b border-[#111111]/8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-3">
            {TRUST_BAR_ITEMS.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-xs font-button font-medium text-[#111111]/85"
              >
                <Check className="w-3.5 h-3.5 text-[#C8A44D] shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ABOUT PREVIEW */}
      <section className="bg-white py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] border border-[#111111]/10 overflow-hidden bg-[#FAF7F2]">
                <ResilientImage
                  src={siteConfig.aboutPreviewImageUrl}
                  alt={`${siteConfig.founderName}, Founder of ${siteConfig.brandName}, inside the Ibadan tailoring atelier`}
                  wrapperClassName="w-full h-full"
                  className="w-full h-full object-cover object-top"
                  fallbackTitle={siteConfig.founderName}
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
                {siteConfig.aboutPreviewEyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#111111] leading-tight">
                {siteConfig.aboutPreviewHeading}
              </h2>
              <p className="font-editorial italic text-xl sm:text-2xl text-[#111111]/80 leading-relaxed">
                {siteConfig.aboutPreviewQuote}
              </p>
              <p className="text-[15px] text-[#111111]/75 leading-[1.75] max-w-2xl">
                {siteConfig.aboutPreviewBody}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="inline-flex items-center gap-2.5 px-6 py-3 border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white font-button text-xs font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
                >
                  <span>{siteConfig.aboutPreviewCtaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SERVICES PREVIEW (Soft Cream Band) */}
      <section className="bg-[#FAF7F2] py-20 md:py-24 border-y border-[#111111]/8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3 max-w-2xl">
              <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
                Atelier Services
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#111111]">
                Craftsmanship Tailored to Every Occasion
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('services')}
              className="inline-flex items-center gap-2 font-button text-xs font-semibold tracking-[0.1em] uppercase text-[#111111] hover:text-[#C8A44D] transition-colors cursor-pointer self-start md:self-auto"
            >
              <span>Explore All Services</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service) => {
              const serviceImage = resolveCollectionImage(
                service.galleryCategories[0] ?? 'Occasion Dresses',
                service.imageUrl
              );
              const priceInfo = getPriceDisplay(service);
              const waLink = buildWhatsAppUrl(
                `Hello ${siteConfig.brandName}, I would like to inquire about your ${service.title} service.`,
                siteConfig.whatsappNumberRaw
              );
              return (
                <article
                  key={service.id}
                  className="group bg-white border border-[#111111]/8 flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#FAF7F2]">
                    <ResilientImage
                      src={serviceImage}
                      alt={service.title}
                      wrapperClassName="w-full h-full"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackTitle={service.title}
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-2 text-[#C8A44D] mb-2.5">
                      {SERVICE_ICONS[service.iconName] ?? <Scissors className="w-4 h-4" />}
                      <span className="font-button text-[11px] font-medium tracking-[0.1em] uppercase text-[#111111]/55">
                        {service.turnaround}
                      </span>
                    </div>
                    <h3 className="font-display text-xl text-[#111111] mb-2">
                      {service.shortTitle}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#111111]/70 leading-relaxed flex-1">
                      {service.shortDescription}
                    </p>
                    <p
                      className={`mt-3 text-xs font-button ${
                        priceInfo.hasVisiblePrice
                          ? 'font-semibold text-[#111111] tabular-nums'
                          : 'text-[#9E7E38]'
                      }`}
                    >
                      {priceInfo.label}
                      {priceInfo.hasVisiblePrice && priceInfo.unit ? ` ${priceInfo.unit}` : ''}
                    </p>
                    <div className="mt-4 pt-4 border-t border-[#111111]/8 flex items-center justify-between gap-2">
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-button text-[11px] font-semibold tracking-[0.08em] uppercase text-[#111111] hover:text-[#C8A44D] transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#C8A44D]" />
                        <span>WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          startOrderWithPrefill({
                            serviceType: service.orderServiceOption,
                          })
                        }
                        className="font-button text-[11px] font-semibold tracking-[0.08em] uppercase text-[#C8A44D] hover:text-[#111111] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {priceInfo.hasVisiblePrice ? 'Order →' : 'Request Quote →'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section className="bg-white py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14 space-y-3">
            <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
              The Bespoke Experience
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#111111]">
              How Your Custom Outfit Comes to Life
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div
                key={step.number}
                className="pt-6 border-t border-[#111111]/15 space-y-2.5"
              >
                <span className="font-display text-2xl text-[#C8A44D] tabular-nums">
                  {step.number}.
                </span>
                <h3 className="font-display text-xl text-[#111111]">{step.title}</h3>
                <p className="text-sm text-[#111111]/70 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FEATURED COLLECTIONS (Soft Cream Band) */}
      <section className="bg-[#FAF7F2] py-20 md:py-24 border-y border-[#111111]/8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3 max-w-2xl">
              <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
                Curated Lookbooks
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#111111]">
                Featured Collections
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('gallery')}
              className="inline-flex items-center gap-2 font-button text-xs font-semibold tracking-[0.1em] uppercase text-[#111111] hover:text-[#C8A44D] transition-colors cursor-pointer self-start md:self-auto"
            >
              <span>Open Full Gallery</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURED_COLLECTIONS.map((col, index) => {
              const imgUrl = resolveCollectionImage(col.galleryCategory, col.imageUrl);
              const isWide = index === 0;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => openGalleryCategory(col.galleryCategory)}
                  className={`group relative overflow-hidden bg-white border border-[#111111]/10 text-left cursor-pointer ${
                    isWide ? 'sm:col-span-2 aspect-[4/3] sm:aspect-auto sm:min-h-[420px]' : 'aspect-[3/4]'
                  }`}
                >
                  <ResilientImage
                    src={imgUrl}
                    alt={col.title}
                    wrapperClassName="w-full h-full"
                    className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
                      isWide ? 'object-[center_18%]' : 'object-top'
                    }`}
                    fallbackTitle={col.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/80 via-[#111111]/20 to-transparent flex flex-col justify-end p-6">
                    <h3 className="font-display text-xl sm:text-2xl text-white">
                      {col.title}
                    </h3>
                    <p className="text-xs text-white/80 mt-1 line-clamp-2 max-w-sm">
                      {col.subtitle}
                    </p>
                    <span className="inline-flex items-center gap-1.5 mt-3 font-button text-[11px] font-semibold tracking-[0.1em] uppercase text-[#C8A44D]">
                      <span>Explore Collection</span>
                      <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE KESH DESIGN */}
      <section className="bg-white py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14 space-y-3">
            <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
              The Kesh Standard
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#111111]">
              Why Discerning Women Choose {siteConfig.brandName}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_ITEMS.map((item, idx) => (
              <div
                key={item.title}
                className="p-6 border border-[#111111]/10 bg-white space-y-2.5"
              >
                <p className="font-button text-xs text-[#C8A44D] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </p>
                <h3 className="font-display text-lg text-[#111111]">{item.title}</h3>
                <p className="text-xs sm:text-[13px] text-[#111111]/70 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. SOCIAL PROOF / TESTIMONIALS (Soft Cream Band) */}
      <section className="bg-[#FAF7F2] py-20 md:py-24 border-y border-[#111111]/8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12 space-y-3">
            <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
              Client Voices
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#111111]">
              Loved by Women Across Nigeria
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.id}
                className="bg-white border border-[#111111]/8 p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div
                    className="flex items-center gap-1 text-[#C8A44D]"
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#C8A44D]" />
                    ))}
                  </div>
                  <blockquote className="font-editorial text-xl sm:text-2xl text-[#111111] leading-snug">
                    “{item.quote}”
                  </blockquote>
                </div>

                <figcaption className="pt-4 border-t border-[#111111]/8">
                  <p className="font-display text-base text-[#111111]">{item.author}</p>
                  <p className="text-xs text-[#111111]/60 mt-0.5">
                    {item.role} · {item.occasion}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 9. SOCIAL MEDIA JOURNEY */}
      <section className="bg-white py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 text-center space-y-6">
          <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
            Atelier Dispatches
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#111111]">
            Follow Our Fashion Journey
          </h2>
          <p className="text-sm text-[#111111]/70 max-w-xl mx-auto leading-relaxed">
            Discover fresh studio reveals, fabric unboxings, bridal fittings, and styling
            notes across our social channels.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            {siteConfig.socials.map((social) => (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 border border-[#111111]/15 hover:border-[#C8A44D] hover:bg-[#FAF7F2] text-[#111111] transition-colors flex items-center gap-2.5"
              >
                <span className="font-button text-xs font-semibold tracking-[0.1em] uppercase">
                  {social.name}
                </span>
                <span aria-hidden="true" className="text-[#C8A44D]">
                  ·
                </span>
                <span className="text-xs text-[#111111]/65">{social.handle}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FINAL CTA (Luxury Black Editorial Band) */}
      <section className="bg-[#111111] text-white py-20 md:py-24">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-6">
          <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
            {siteConfig.finalCtaEyebrow}
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-medium text-white leading-tight">
            {siteConfig.finalCtaHeading}
          </h2>
          <p className="text-sm sm:text-base text-white/75 max-w-2xl mx-auto leading-relaxed">
            {siteConfig.finalCtaBody}
          </p>
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => navigate('order')}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#C8A44D] hover:bg-[#D4AF37] text-[#111111] font-button text-xs font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{siteConfig.finalPrimaryCtaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={buildWhatsAppUrl(
                `Hello ${siteConfig.brandName}, I am ready to create my dream outfit and would love to discuss my design.`,
                siteConfig.whatsappNumberRaw
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-white/30 hover:border-[#C8A44D] text-white hover:text-[#C8A44D] font-button text-xs font-semibold tracking-[0.1em] uppercase transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{siteConfig.finalSecondaryCtaLabel}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
