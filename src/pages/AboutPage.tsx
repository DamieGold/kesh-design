import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { DriveSyncBanner } from '../components/DriveSyncBanner';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import { BRAND_IMAGES, BRAND_INFO, CORE_VALUES } from '../data/keshData';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export const AboutPage: React.FC = () => {
  const { navigate, behindTheScenesImages } = useStore();

  return (
    <div className="bg-white text-[#111111]">
      {/* Page Masthead */}
      <section className="bg-[#FAF7F2] border-b border-[#111111]/8 py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
              About Kesh Design · Est. 2018
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#111111] leading-tight">
              Tailored Elegance Born in Ibadan, Worn Across Nigeria
            </h1>
            <p className="font-editorial italic text-xl sm:text-2xl text-[#111111]/75">
              Celebrating feminine poise, precision craftsmanship, and authentic African
              luxury since 2018.
            </p>
          </div>
        </div>
      </section>

      {/* Founder Story & Brand Story */}
      <section className="bg-white py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="relative aspect-[3/4] border border-[#111111]/10 overflow-hidden bg-[#FAF7F2]">
                <ResilientImage
                  src={BRAND_IMAGES.founderPortrait}
                  alt="Keshinro Funbi Adunni, Founder and Creative Director of Kesh Design, in her Ibadan tailoring atelier"
                  eager
                  wrapperClassName="w-full h-full"
                  className="w-full h-full object-cover object-top"
                  fallbackTitle={BRAND_INFO.founder}
                />
              </div>
              <p className="text-xs text-[#111111]/60 font-button tracking-[0.06em] uppercase">
                Creative Director · {BRAND_INFO.founder}
              </p>
            </div>

            <div className="lg:col-span-7 space-y-10">
              <div className="space-y-4">
                <p className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D]">
                  Founder Story
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#111111]">
                  {BRAND_INFO.founder}
                </h2>
                <p className="text-[15px] text-[#111111]/75 leading-[1.8]">
                  {BRAND_INFO.founder} is the creative force behind Kesh Design. Driven by
                  passion, creativity, and excellence, she founded the brand to empower
                  women through beautifully tailored fashion that inspires confidence,
                  elegance, and self-expression.
                </p>
              </div>

              <div className="pt-8 border-t border-[#111111]/10 space-y-4">
                <p className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D]">
                  Our Brand Story
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#111111]">
                  From a Dedicated Ibadan Atelier to a Nationwide Trusted Name
                </h3>
                <p className="text-[15px] text-[#111111]/75 leading-[1.8]">
                  Established in 2018 in Ibadan, Oyo State, Kesh Design grew from an
                  unwavering conviction that Nigerian women deserve bespoke tailoring with
                  zero compromises—where timelines are honored, measurements are respected,
                  and every garment arrives finished to perfection inside and out.
                </p>
                <p className="text-[15px] text-[#111111]/75 leading-[1.8]">
                  Today, we serve corporate executives, brides, wedding guests, church
                  women, entrepreneurs, and fabric lovers across Ibadan, Lagos, Abuja, Port
                  Harcourt, and nationwide—pairing modern global silhouettes with the rich
                  artistry of Ankara, French lace, silk, and handwoven Aso-Oke.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision (Soft Cream Band) */}
      <section className="bg-[#FAF7F2] border-y border-[#111111]/8 py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            <div className="bg-white border border-[#111111]/10 p-8 sm:p-10 space-y-4">
              <p className="font-button text-xs font-semibold tracking-[0.16em] uppercase text-[#C8A44D]">
                Our Mission
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#111111]">
                Empowering Women Through Craft
              </h2>
              <p className="font-editorial text-xl text-[#111111]/85 leading-relaxed">
                To empower women through expertly tailored fashion that combines
                creativity, craftsmanship, and exceptional customer service.
              </p>
            </div>

            <div className="bg-white border border-[#111111]/10 p-8 sm:p-10 space-y-4">
              <p className="font-button text-xs font-semibold tracking-[0.16em] uppercase text-[#C8A44D]">
                Our Vision
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#111111]">
                Setting the Standard in Nigerian Fashion
              </h2>
              <p className="font-editorial text-xl text-[#111111]/85 leading-relaxed">
                To become one of Nigeria’s most respected fashion brands known for
                elegance, innovation, and quality.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-white py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12 space-y-3">
            <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
              What Guides Every Stitch
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#111111]">
              Our Core Values
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {CORE_VALUES.map((val) => (
              <div
                key={val.title}
                className="p-6 border border-[#111111]/10 bg-white space-y-3"
              >
                <span className="font-display text-2xl text-[#C8A44D] tabular-nums">
                  {val.number}
                </span>
                <h3 className="font-display text-xl text-[#111111]">{val.title}</h3>
                <p className="text-xs sm:text-[13px] text-[#111111]/70 leading-relaxed">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Behind The Brand Images */}
      <section className="bg-[#FAF7F2] border-t border-[#111111]/8 py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
                Inside The Studio
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#111111]">
                Behind The Brand
              </h2>
              <p className="text-sm text-[#111111]/70 leading-relaxed">
                A glimpse into our pattern drafting, textile curation, and couture finishing
                inside the Kesh Design studio in Ibadan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('gallery')}
              className="inline-flex items-center gap-2 font-button text-xs font-semibold tracking-[0.1em] uppercase text-[#111111] hover:text-[#C8A44D] transition-colors cursor-pointer"
            >
              <span>View Full Portfolio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {behindTheScenesImages.map((imgUrl, idx) => (
              <div
                key={`${imgUrl}-${idx}`}
                className="bg-white border border-[#111111]/10 overflow-hidden"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#FAF7F2]">
                  <ResilientImage
                    src={imgUrl}
                    alt={`Kesh Design behind the brand studio craft ${idx + 1}`}
                    wrapperClassName="w-full h-full"
                    className="w-full h-full object-cover object-top"
                    fallbackTitle="Kesh Design Studio"
                  />
                </div>
                <div className="p-4 text-xs text-[#111111]/65 font-button tracking-[0.04em]">
                  {idx === 0
                    ? '01. Founder Funbi Keshinro Inside The Ibadan Studio'
                    : idx === 1
                      ? '02. Handwoven Aso-Oke & White Satin Studio Lookbook'
                      : '03. Signature Gold Damask & Lace Traditional Couture'}
                </div>
              </div>
            ))}
          </div>

          <DriveSyncBanner compact />

          <div className="pt-4 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('order')}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
            >
              <span>Start Your Bespoke Order</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <a
              href={buildWhatsAppUrl(
                'Hello Kesh Design, I would love to schedule a personal fashion consultation.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#111111]/25 hover:border-[#C8A44D] text-[#111111] hover:text-[#C8A44D] font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#C8A44D]" />
              <span>Book Consultation on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
