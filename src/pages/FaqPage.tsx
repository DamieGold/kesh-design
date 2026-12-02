import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, MessageCircle, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { FaqItem } from '../types';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const FAQ_CATEGORIES: ('All' | FaqItem['category'])[] = [
  'All',
  'Ordering & Timing',
  'Fabrics & Sourcing',
  'Measurements & Fit',
  'Delivery & Nationwide',
];

export const FaqPage: React.FC = () => {
  const { navigate, faqs, siteConfig } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<'All' | FaqItem['category']>('All');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  const visibleFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter((item) => {
      const catOk = selectedCategory === 'All' || item.category === selectedCategory;
      const textOk =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [faqs, selectedCategory, query]);

  return (
    <div className="bg-white text-[#111111]">
      {/* Masthead */}
      <section className="bg-[#FAF7F2] border-b border-[#111111]/8 py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-6">
          <div className="space-y-3">
            <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
              Client Guidance
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#111111]">
              Frequently Asked Questions
            </h1>
            <p className="text-[15px] text-[#111111]/75 leading-relaxed">
              Clear answers on bespoke production timelines, fabric sourcing, remote
              measurements, alterations, bridal bookings, and nationwide delivery.
            </p>
          </div>

          <div className="relative max-w-lg">
            <Search className="w-4 h-4 text-[#111111]/45 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g. delivery, fabrics, bridal, measurements)..."
              aria-label="Search frequently asked questions"
              className="w-full pl-11 pr-4 py-3 bg-white border border-[#111111]/15 text-sm focus:outline-none focus:border-[#C8A44D]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FAQ_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 font-button text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#111111]/75 border-[#111111]/12 hover:border-[#C8A44D]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ Accordion List */}
      <section className="py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-12">
          {visibleFaqs.length === 0 ? (
            <div className="p-10 text-center bg-[#FAF7F2] border border-[#111111]/8 space-y-3">
              <p className="font-display text-xl text-[#111111]">No matching answers found</p>
              <p className="text-sm text-[#111111]/70">
                Try clearing your search or message our studio directly on WhatsApp.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('All');
                }}
                className="px-5 py-2.5 bg-[#111111] text-white font-button text-xs uppercase tracking-[0.08em] cursor-pointer"
              >
                Show All FAQs
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#111111]/10 border-y border-[#111111]/10">
              {visibleFaqs.map((faq) => {
                const isOpen = openId === faq.id;
                return (
                  <div key={faq.id} className="py-1">
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="w-full py-5 text-left flex items-center justify-between gap-6 cursor-pointer group"
                    >
                      <div className="space-y-1">
                        <span className="block font-button text-[11px] uppercase tracking-[0.1em] text-[#C8A44D]">
                          {faq.category}
                        </span>
                        <span className="font-display text-xl sm:text-2xl text-[#111111] group-hover:text-[#C8A44D] transition-colors">
                          {faq.question}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-[#C8A44D] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-6 pr-8 text-[15px] text-[#111111]/75 leading-[1.75]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Direct Support Card */}
          <div className="bg-[#FAF7F2] border border-[#111111]/10 p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-lg">
              <h2 className="font-display text-2xl sm:text-3xl text-[#111111]">
                Still Have a Question?
              </h2>
              <p className="text-sm text-[#111111]/75 leading-relaxed">
                Speak directly with Kesh Design’s atelier team for personal advice on
                yardage, bridal bookings, or custom styling.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={buildWhatsAppUrl(
                  `Hello ${siteConfig.brandName}, I have a question about placing an order.`,
                  siteConfig.whatsappNumberRaw
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#C8A44D]" />
                <span>Chat On WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => navigate('order')}
                className="inline-flex items-center gap-2 px-5 py-3.5 border border-[#111111]/25 hover:border-[#C8A44D] text-[#111111] font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer"
              >
                <span>Order Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
