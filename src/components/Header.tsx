import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { PageRoute } from '../types';

const DESKTOP_NAV_LINKS: { route: PageRoute; label: string }[] = [
  { route: 'about', label: 'About' },
  { route: 'services', label: 'Services' },
  { route: 'fabrics', label: 'Fabric Store' },
  { route: 'gallery', label: 'Gallery' },
  { route: 'contact', label: 'Contact' },
];

const MOBILE_NAV_LINKS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'about', label: 'About' },
  { route: 'services', label: 'Services' },
  { route: 'fabrics', label: 'Fabric Store' },
  { route: 'gallery', label: 'Gallery & Inspiration' },
  { route: 'order', label: 'Order Now' },
  { route: 'faqs', label: 'FAQs' },
  { route: 'contact', label: 'Contact' },
];

export const Header: React.FC = () => {
  const { route, navigate, navigateTarget, siteConfig } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [route]);

  const handleNavClick = (target: PageRoute) => {
    navigate(target);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#111111]/8">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="font-display text-xl md:text-2xl font-semibold tracking-tight text-[#111111] hover:text-[#C8A44D] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A44D] rounded-sm"
        >
          {siteConfig.brandName}
        </a>

        {/* Zone 2: 5 Concise Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {DESKTOP_NAV_LINKS.map((link) => {
            const active = route === link.route;
            return (
              <a
                key={link.route}
                href={`#/${link.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.route);
                }}
                className={`relative py-1 font-button text-[13px] font-medium tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A44D] rounded-sm ${
                  active
                    ? 'text-[#111111]'
                    : 'text-[#111111]/70 hover:text-[#111111]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#C8A44D] transition-transform duration-200 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action CTA (desktop) + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigateTarget(siteConfig.headerCtaTarget)}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A44D] focus-visible:ring-offset-2"
          >
            {siteConfig.headerCtaLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#111111] hover:text-[#C8A44D] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A44D]"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#111111]/10 bg-white">
          <nav
            aria-label="Mobile Navigation"
            className="max-w-7xl mx-auto px-6 py-6 flex flex-col gap-1"
          >
            {MOBILE_NAV_LINKS.map((link) => {
              const active = route === link.route;
              return (
                <button
                  key={link.route}
                  type="button"
                  onClick={() => handleNavClick(link.route)}
                  className={`w-full text-left py-3 px-3 font-button text-sm tracking-[0.04em] transition-colors cursor-pointer flex items-center justify-between border-b border-[#111111]/6 last:border-b-0 ${
                    active
                      ? 'text-[#C8A44D] font-semibold'
                      : 'text-[#111111]/85 hover:text-[#111111]'
                  }`}
                >
                  <span>{link.label}</span>
                  {active && <span className="text-xs text-[#C8A44D]">Current</span>}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};
