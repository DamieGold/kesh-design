import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, MessageCircle } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import type { FabricItem } from '../types';
import { getPriceDisplay } from '../utils/pricing';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const FABRIC_FILTERS: ('All' | FabricItem['category'])[] = [
  'All',
  'Ankara',
  'Lace',
  'Satin',
  'Silk',
  'Chiffon',
  'Crepe',
  'Aso-Oke',
  'Bridal Fabrics',
];

export const FabricStorePage: React.FC = () => {
  const { fabrics, siteConfig, driveAssets, startOrderWithPrefill } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<'All' | FabricItem['category']>('All');

  const driveFabricPhotos = useMemo(
    () => driveAssets.filter((item) => item.category === 'Fabric Collections'),
    [driveAssets]
  );

  const visibleFabrics = useMemo(() => {
    if (selectedCategory === 'All') return fabrics;
    return fabrics.filter((item) => item.category === selectedCategory);
  }, [fabrics, selectedCategory]);

  return (
    <div className="bg-white text-[#111111]">
      {/* Masthead */}
      <section className="bg-[#FAF7F2] border-b border-[#111111]/8 py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-6">
          <div className="max-w-3xl space-y-4">
            <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
              {siteConfig.brandName} Fabric Store
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#111111] leading-tight">
              Premium Fabric Collection
            </h1>
            <p className="text-[15px] text-[#111111]/75 leading-relaxed">
              Explore our carefully selected collection of quality fabrics suitable for
              weddings, corporate wear, native attire, and custom outfits. Order fabric
              only or pair directly with our bespoke tailoring studio—delivered nationwide.
            </p>
          </div>

          {/* Interactive Filter Controls */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {FABRIC_FILTERS.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 font-button text-xs font-medium tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap border ${
                    active
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#111111]/80 border-[#111111]/12 hover:border-[#C8A44D] hover:text-[#111111]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Fabric Catalog Grid */}
      <section className="bg-white py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {visibleFabrics.map((fabric, index) => {
              const driveMatch = driveFabricPhotos[index % Math.max(driveFabricPhotos.length, 1)];
              const imageUrl =
                driveFabricPhotos.length > 0 && driveMatch
                  ? driveMatch.imageUrl
                  : fabric.imageUrl;

              const priceInfo = getPriceDisplay(fabric);

              const waHref = buildWhatsAppUrl(
                `Hello ${siteConfig.brandName}, I would like to inquire about availability and pricing for ${fabric.name} (${fabric.category}) from your Fabric Store.`,
                siteConfig.whatsappNumberRaw
              );

              return (
                <article
                  key={fabric.id}
                  className="bg-white border border-[#111111]/10 flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="relative aspect-square overflow-hidden bg-[#FAF7F2]">
                    <ResilientImage
                      src={imageUrl}
                      alt={`${fabric.name} — ${fabric.category} fabric at ${siteConfig.brandName}`}
                      eager={index < 3}
                      wrapperClassName="w-full h-full"
                      className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                      fallbackTitle={fabric.name}
                    />
                  </div>

                  <div className="p-6 flex flex-col flex-1 space-y-4">
                    {/* Clean Unboxed Metadata */}
                    <div className="flex items-center justify-between gap-2 text-xs font-button">
                      <span className="tracking-[0.1em] uppercase text-[#111111]/55">
                        {fabric.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#111111] font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#C8A44D]" />
                        <span>{fabric.availability}</span>
                      </span>
                    </div>

                    <div className="space-y-2 flex-1">
                      <h2 className="font-display text-2xl text-[#111111]">
                        {fabric.name}
                      </h2>
                      <p className="text-sm text-[#111111]/72 leading-relaxed">
                        {fabric.description}
                      </p>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-[#111111]/8 text-xs text-[#111111]/65">
                      <p>
                        <strong className="text-[#111111] font-medium">Ideal For:</strong>{' '}
                        {fabric.idealFor}
                      </p>
                      {fabric.originNote && <p>{fabric.originNote}</p>}
                      {priceInfo.hasVisiblePrice ? (
                        <p className="text-[#111111] font-semibold text-sm tabular-nums">
                          {priceInfo.label}
                          {priceInfo.unit ? (
                            <span className="text-xs font-normal text-[#111111]/60 ml-1">
                              {priceInfo.unit}
                            </span>
                          ) : null}
                        </p>
                      ) : (
                        <p className="text-[#9E7E38] font-medium">
                          {fabric.priceGuidance || 'Price on Request'}
                        </p>
                      )}
                    </div>

                    {/* Swatch Preview */}
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[11px] font-button uppercase tracking-[0.06em] text-[#111111]/55">
                        Signature Shades:
                      </span>
                      <div className="flex items-center gap-1.5">
                        {fabric.swatches.map((hex) => (
                          <span
                            key={hex}
                            style={{ backgroundColor: hex }}
                            className="w-4 h-4 rounded-full border border-[#111111]/20"
                            title={hex}
                          />
                        ))}
                      </div>
                    </div>

                    {/* CTAs */}
                    <div className="pt-4 border-t border-[#111111]/8 flex flex-col sm:flex-row gap-2.5">
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.06em] uppercase transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#C8A44D]" />
                        <span>{priceInfo.hasVisiblePrice ? 'WhatsApp Inquiry' : 'Request Quote'}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          startOrderWithPrefill({
                            serviceType: 'Fabric Purchase',
                            fabricOption: 'supply-fabric',
                            fabricType:
                              fabric.category === 'Bridal Fabrics'
                                ? 'Lace'
                                : fabric.category,
                            styleNotes: `Interested in ${fabric.name} (${fabric.category})`,
                          })
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-3 border border-[#111111]/20 hover:border-[#C8A44D] text-[#111111] hover:text-[#C8A44D] font-button text-xs font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Order</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
