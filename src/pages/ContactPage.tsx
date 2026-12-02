import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { IbadanStudioMap } from '../components/IbadanStudioMap';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import { BRAND_IMAGES } from '../data/keshData';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export const ContactPage: React.FC = () => {
  const { saveContactSubmission, siteConfig } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Bespoke Outfit Inquiry');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Please enter your name.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!message.trim()) nextErrors.message = 'Please enter your message.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    saveContactSubmission({
      id: `MSG-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject,
      message: message.trim(),
      submittedAt: new Date().toLocaleString(),
    });

    setSubmittedNote(
      `Thank you, ${name.trim()}. Your inquiry regarding "${subject}" has been saved. For an immediate reply, you can also reach us on WhatsApp.`
    );
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="bg-white text-[#111111]">
      {/* Masthead */}
      <section className="bg-[#FAF7F2] border-b border-[#111111]/8 py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-4">
          <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
            Visit Or Message Our Atelier
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#111111]">
            Contact Kesh Design
          </h1>
          <p className="text-[15px] text-[#111111]/75 max-w-2xl leading-relaxed">
            Reach our Ibadan fashion design studio for private consultations, bridal
            appointments, fabric sourcing, or nationwide delivery inquiries.
          </p>
        </div>
      </section>

      {/* Contact Details + Validated Contact Form */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left 5 Columns: Direct Info, Hours & WhatsApp Contact Card */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-6">
              <div className="flex items-start gap-4 pb-5 border-b border-[#111111]/8">
                <Phone className="w-5 h-5 text-[#C8A44D] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-button text-xs font-semibold uppercase tracking-[0.1em] text-[#111111]/55">
                    Phone Lines
                  </p>
                  <div className="space-y-1 text-base font-medium tabular-nums">
                    {siteConfig.phones.map((num) => (
                      <a
                        key={num}
                        href={`tel:${num}`}
                        className="block hover:text-[#C8A44D] transition-colors"
                      >
                        {num}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4 pb-5 border-b border-[#111111]/8">
                <Mail className="w-5 h-5 text-[#C8A44D] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-button text-xs font-semibold uppercase tracking-[0.1em] text-[#111111]/55">
                    Email
                  </p>
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="text-base font-medium hover:text-[#C8A44D] transition-colors"
                  >
                    {siteConfig.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 pb-5 border-b border-[#111111]/8">
                <MapPin className="w-5 h-5 text-[#C8A44D] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-button text-xs font-semibold uppercase tracking-[0.1em] text-[#111111]/55">
                    Studio Location
                  </p>
                  <p className="text-base font-medium text-[#111111]">
                    {siteConfig.location}
                  </p>
                  <p className="text-xs text-[#111111]/65">
                    Private fittings by appointment · Nationwide delivery across Nigeria
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Clock className="w-5 h-5 text-[#C8A44D] shrink-0 mt-0.5" />
                <div className="space-y-2 flex-1">
                  <p className="font-button text-xs font-semibold uppercase tracking-[0.1em] text-[#111111]/55">
                    Business Hours
                  </p>
                  <ul className="space-y-1.5 text-sm tabular-nums">
                    {siteConfig.hours.map((row) => (
                      <li
                        key={row.days}
                        className="flex justify-between gap-4 border-b border-[#111111]/6 pb-1.5 last:border-b-0"
                      >
                        <span className="text-[#111111]/75">{row.days}</span>
                        <span className="font-medium text-[#111111]">{row.time}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Dedicated WhatsApp Contact Card */}
            <div className="bg-[#111111] text-white p-7 space-y-4">
              <p className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D]">
                Fastest Response
              </p>
              <h2 className="font-display text-2xl text-white">
                WhatsApp Atelier Concierge
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                Send inspiration photos, check live fabric availability, or confirm your
                fitting slot directly with {siteConfig.brandName}.
              </p>
              <a
                href={buildWhatsAppUrl(
                  `Hello ${siteConfig.brandName}, I am reaching out from your Contact page.`,
                  siteConfig.whatsappNumberRaw
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#C8A44D] hover:bg-[#D4AF37] text-[#111111] font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors w-full"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat On WhatsApp ({siteConfig.whatsappDisplay || siteConfig.phones[0]})</span>
              </a>
            </div>

            {/* Social Links */}
            <div className="pt-2 space-y-3">
              <p className="font-button text-xs font-semibold uppercase tracking-[0.12em] text-[#111111]/55">
                Follow {siteConfig.brandName}
              </p>
              <div className="flex flex-wrap gap-3">
                {siteConfig.socials.map((s) => (
                  <a
                    key={s.name}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 border border-[#111111]/15 hover:border-[#C8A44D] text-xs font-button font-medium text-[#111111] hover:text-[#C8A44D] transition-colors"
                  >
                    {s.name}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right 7 Columns: Contact Form */}
          <div className="lg:col-span-7 bg-[#FAF7F2] border border-[#111111]/10 p-6 sm:p-10 space-y-6">
            <div className="space-y-2">
              <p className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D]">
                Send A Message
              </p>
              <h2 className="font-display text-3xl text-[#111111]">
                Studio Inquiry Form
              </h2>
              <p className="text-sm text-[#111111]/70">
                Tell us about your upcoming event, corporate wardrobe, bridal vision, or
                fabric request.
              </p>
            </div>

            {submittedNote && (
              <div
                role="status"
                className="p-4 bg-white border border-[#C8A44D] flex items-start gap-3 text-sm text-[#111111]"
              >
                <CheckCircle2 className="w-5 h-5 text-[#C8A44D] shrink-0 mt-0.5" />
                <p>{submittedNote}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className={`w-full px-4 py-3 bg-white border text-sm focus:outline-none focus:border-[#C8A44D] ${
                      errors.name ? 'border-red-500' : 'border-[#111111]/18'
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs text-red-600 mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`w-full px-4 py-3 bg-white border text-sm focus:outline-none focus:border-[#C8A44D] ${
                      errors.email ? 'border-red-500' : 'border-[#111111]/18'
                    }`}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                  >
                    Phone / WhatsApp Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0805 289 1926"
                    className="w-full px-4 py-3 bg-white border border-[#111111]/18 text-sm tabular-nums focus:outline-none focus:border-[#C8A44D]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                  >
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                  >
                    <option value="Bespoke Outfit Inquiry">Bespoke Outfit Inquiry</option>
                    <option value="Bridal Consultation">Bridal Consultation</option>
                    <option value="Corporate Wear Order">Corporate Wear Order</option>
                    <option value="Fabric Store Inquiry">Fabric Store Inquiry</option>
                    <option value="Alterations & Fitting">Alterations & Fitting</option>
                    <option value="Nationwide Delivery Question">
                      Nationwide Delivery Question
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your design ideas, event date, or questions..."
                  className={`w-full px-4 py-3 bg-white border text-sm focus:outline-none focus:border-[#C8A44D] ${
                    errors.message ? 'border-red-500' : 'border-[#111111]/18'
                  }`}
                />
                {errors.message && (
                  <p className="text-xs text-red-600 mt-1">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Inquiry</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Interactive Ibadan Google Map + Studio Images */}
      <section className="bg-[#FAF7F2] border-t border-[#111111]/8 py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="space-y-3">
            <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
              Find Us In Oyo State
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#111111]">
              Ibadan Atelier Map & Studio Preview
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7">
              <IbadanStudioMap />
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
              <div className="border border-[#111111]/10 bg-white overflow-hidden">
                <div className="relative aspect-[16/9] overflow-hidden bg-[#FAF7F2]">
                  <ResilientImage
                    src={BRAND_IMAGES.atelierStudio}
                    alt="Kesh Design Ibadan tailoring studio workspace and draping suite"
                    wrapperClassName="w-full h-full"
                    className="w-full h-full object-cover object-center"
                    fallbackTitle="Ibadan Atelier"
                  />
                </div>
                <p className="p-3.5 text-xs text-[#111111]/70 font-button">
                  Bespoke Fitting & Draping Suite · Ibadan
                </p>
              </div>

              <div className="border border-[#111111]/10 bg-white overflow-hidden">
                <div className="relative aspect-[16/9] overflow-hidden bg-[#FAF7F2]">
                  <ResilientImage
                    src={BRAND_IMAGES.fabricCollection}
                    alt="Curated luxury fabrics inside Kesh Design Ibadan studio"
                    wrapperClassName="w-full h-full"
                    className="w-full h-full object-cover object-center"
                    fallbackTitle="Fabric Vault"
                  />
                </div>
                <p className="p-3.5 text-xs text-[#111111]/70 font-button">
                  Curated Lace, Silk, Ankara & Aso-Oke Swatch Bar
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
