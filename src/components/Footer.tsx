import React, { useState } from 'react';
import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_INFO } from '../data/keshData';
import type { PageRoute } from '../types';

const FOOTER_LINKS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'about', label: 'About' },
  { route: 'services', label: 'Services' },
  { route: 'fabrics', label: 'Fabric Store' },
  { route: 'gallery', label: 'Gallery' },
  { route: 'order', label: 'Order Now' },
  { route: 'faqs', label: 'FAQs' },
  { route: 'contact', label: 'Contact' },
];

export const Footer: React.FC = () => {
  const { navigate, subscribeNewsletter, siteConfig } = useStore();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = subscribeNewsletter(email);
    setStatus(result);
    if (result.ok) {
      setEmail('');
    }
  };

  return (
    <footer className="bg-[#111111] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-medium tracking-wide text-white">
                {siteConfig.brandName}
              </h2>
              <p className="font-editorial italic text-lg text-[#C8A44D] mt-1">
                {siteConfig.brandTagline}
              </p>
            </div>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              Founded in {BRAND_INFO.foundedYear} by {siteConfig.founderName} in Ibadan, Nigeria.
              Crafting bespoke women’s couture, corporate tailoring, bridal gowns, native
              attire, and curated luxury fabrics with nationwide delivery.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              {siteConfig.socials.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-button text-xs tracking-[0.08em] uppercase text-white/75 hover:text-[#C8A44D] transition-colors pb-0.5 border-b border-white/20 hover:border-[#C8A44D]"
                >
                  {social.name}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D] mb-5">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {FOOTER_LINKS.map((link) => (
                <li key={link.route}>
                  <a
                    href={`#/${link.route === 'home' ? '' : link.route}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(link.route);
                    }}
                    className="text-sm text-white/75 hover:text-[#C8A44D] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="lg:col-span-3 space-y-6">
            <div>
              <h3 className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D] mb-5">
                Atelier Contact
              </h3>
              <ul className="space-y-3 text-sm text-white/80">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#C8A44D] shrink-0 mt-0.5" />
                  <span>{siteConfig.location}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#C8A44D] shrink-0 mt-0.5" />
                  <span className="tabular-nums">
                    {siteConfig.phones.join(' · ')}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-[#C8A44D] shrink-0 mt-0.5" />
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="hover:text-[#C8A44D] transition-colors"
                  >
                    {siteConfig.email}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D] mb-3 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" />
                Business Hours
              </h4>
              <ul className="space-y-1.5 text-xs text-white/75 tabular-nums">
                {siteConfig.hours.map((entry) => (
                  <li key={entry.days} className="flex justify-between gap-4 max-w-[240px]">
                    <span>{entry.days}</span>
                    <span className="text-white/95">{entry.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Newsletter Signup */}
          <div className="lg:col-span-3">
            <h3 className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D] mb-5">
              Style Journal & Fabric Drops
            </h3>
            <p className="text-sm text-white/75 leading-relaxed mb-4">
              Receive private previews of new lace, Aso-Oke, and Ankara arrivals plus bespoke
              booking openings.
            </p>
            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              <div>
                <label htmlFor="footer-newsletter" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="w-full px-4 py-3 bg-white/8 border border-white/15 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#C8A44D] transition-colors"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#C8A44D] hover:bg-[#D4AF37] text-[#111111] font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer"
              >
                <span>Join Lookbook List</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              {status && (
                <p
                  role="status"
                  className={`text-xs leading-relaxed ${
                    status.ok ? 'text-[#C8A44D]' : 'text-amber-300'
                  }`}
                >
                  {status.message}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Copyright Rule */}
        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
          <p>© 2026 {siteConfig.brandName}. All Rights Reserved.</p>
          <p className="font-editorial italic text-sm text-white/70">
            Crafted with pride in {siteConfig.location} · Nationwide Delivery
          </p>
        </div>
      </div>
    </footer>
  );
};
