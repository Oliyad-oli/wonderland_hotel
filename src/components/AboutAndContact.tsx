import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Star,
} from 'lucide-react';
import { getPhotoById, getPhotoTitle } from '../data/hotelMedia.ts';
import { getLocalizedAddress, type TranslationDictionary } from '../i18n/translations.ts';
import type { GuestReview, HotelContentSettings, Language } from '../types/hotel.ts';
import { HotelImage } from './HotelImage.tsx';

interface AboutAndContactProps {
  lang: Language;
  t: TranslationDictionary;
  settings: HotelContentSettings;
  reviews: GuestReview[];
  onOpenPortal: () => void;
}

export function AboutAndContact({
  lang,
  t,
  settings,
  reviews,
  onOpenPortal,
}: AboutAndContactProps) {
  const facadePhoto = getPhotoById('exterior-facade-day');
  const corridorPhoto = getPhotoById('corridor-rooms');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const addressDisplay = getLocalizedAddress(settings, lang);

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: name,
          email,
          phone,
          subject,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not send message.');
        return;
      }
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch {
      setErrorMsg('Network error sending message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* About Us Section */}
      <section id="about" className="py-14 md:py-24 bg-[#FAF6F0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden border border-[#E2D6C6] bg-[#EDE3D5] min-h-[240px] sm:min-h-[260px]">
                <HotelImage
                  src={facadePhoto.src}
                  alt={getPhotoTitle(facadePhoto, lang)}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-2xl overflow-hidden border border-[#E2D6C6] bg-[#EDE3D5] min-h-[240px] sm:min-h-[260px]">
                <HotelImage
                  src={corridorPhoto.src}
                  alt={getPhotoTitle(corridorPhoto, lang)}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#9E3B24]">
                {t.about.kicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#241714] leading-tight">
                {t.about.title}
              </h2>
              <p className="text-base font-medium text-[#241714] leading-relaxed">
                {t.about.storyLead}
              </p>
              <p className="text-sm text-[#5C4E44] leading-relaxed">{t.about.storyBody1}</p>
              <p className="text-sm text-[#5C4E44] leading-relaxed">{t.about.storyBody2}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#E2D6C6]">
                {t.about.pillars.map((pillar) => (
                  <div key={pillar.title}>
                    <h3 className="text-sm font-semibold text-[#241714]">{pillar.title}</h3>
                    <p className="text-xs text-[#5C4E44] mt-1 leading-relaxed">{pillar.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Guest Reflections */}
          {reviews.length > 0 && (
            <div className="space-y-6 pt-8 border-t border-[#E2D6C6]">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#241714]">
                  {t.about.reviewsTitle}
                </h3>
                <p className="text-sm text-[#5C4E44] mt-1">{t.about.reviewsSubtitle}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {reviews.slice(0, 6).map((rev) => (
                  <blockquote
                    key={rev.id}
                    className="bg-white border border-[#E2D6C6] rounded-xl p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1 text-[#C59B43]">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-3.5 h-3.5 fill-current"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <p className="text-sm text-[#3A2D28] leading-relaxed">{rev.comment}</p>
                    </div>
                    <footer className="text-xs text-[#6B5E55] pt-3 border-t border-[#EFE7DB]">
                      <strong className="text-[#241714] font-semibold">{rev.guestName}</strong>
                      <span aria-hidden="true"> · </span>
                      <span>{rev.roomCategoryName}</span>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-14 md:py-24 bg-[#F2EAE0] border-t border-[#E2D6C6]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#9E3B24]">
                  {t.contact.kicker}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#241714]">
                  {t.contact.title}
                </h2>
                <p className="text-sm text-[#5C4E44] leading-relaxed">{t.contact.subtitle}</p>
              </div>

              <div className="space-y-4 bg-[#FAF6F0] border border-[#E2D6C6] rounded-2xl p-6 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#9E3B24] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-[#6B5E55]">
                      {t.contact.addressLabel}
                    </p>
                    <p className="text-[#241714] mt-0.5">{addressDisplay}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#9E3B24] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-[#6B5E55]">{t.contact.phoneLabel}</p>
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                      className="text-[#241714] font-semibold hover:text-[#9E3B24] tabular-nums"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#9E3B24] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-[#6B5E55]">{t.contact.hoursLabel}</p>
                    <p className="text-[#241714] mt-0.5">{t.welcome.alwaysOpen}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="min-h-[48px] inline-flex items-center gap-2 px-4 bg-[#241714] hover:bg-[#9E3B24] text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.booking.callReception}</span>
                </a>

                <a
                  href={`https://wa.me/${settings.whatsappInternational}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center gap-2 px-4 bg-[#1E5E3A] hover:bg-[#17492D] text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.booking.whatsappConcierge}</span>
                </a>

                <a
                  href="https://www.facebook.com/HararWonderlandHotel/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center gap-2 px-4 bg-white border border-[#D4C5B0] hover:border-[#241714] text-[#241714] text-xs font-semibold rounded-lg transition-colors"
                >
                  <span>{t.contact.facebookCta}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E2D6C6] rounded-2xl p-5 sm:p-8 shadow-xs">
              <h3 className="font-display text-2xl font-semibold text-[#241714] mb-4">
                {t.contact.formTitle}
              </h3>

              {sent ? (
                <div className="flex items-start gap-3 p-4 bg-[#ECF7F0] border border-[#BFE2CC] rounded-xl text-sm text-[#163F28]">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-2">
                    <p>{t.contact.sentSuccess}</p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="min-h-[48px] text-xs font-semibold underline"
                    >
                      Send another message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  {errorMsg && (
                    <p role="alert" className="text-xs text-[#8F1D1D]">
                      {errorMsg}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-[#4A3D36] mb-1.5"
                      >
                        {t.booking.fullName}
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full min-h-[48px] px-3 text-sm border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-[#4A3D36] mb-1.5"
                      >
                        {t.booking.email}
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full min-h-[48px] px-3 text-sm border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-semibold text-[#4A3D36] mb-1.5"
                      >
                        {t.booking.phone}
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full min-h-[48px] px-3 text-sm border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold text-[#4A3D36] mb-1.5"
                      >
                        {t.contact.subjectLabel}
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full min-h-[48px] px-3 text-sm border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-[#4A3D36] mb-1.5"
                    >
                      {t.contact.messageLabel}
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                      className="w-full p-3 text-sm border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sending}
                    className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 bg-[#9E3B24] hover:bg-[#822F1C] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{t.contact.sendMessage}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer (extra bottom padding on mobile to clear sticky MobileBottomBar) */}
      <footer className="bg-[#241714] text-[#D8CAB8] border-t border-[#C59B43]/25 pt-12 pb-24 md:pb-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <p className="font-display text-2xl font-semibold text-white">{t.brandName}</p>
            <p className="text-sm text-[#BFB09E] max-w-sm leading-relaxed">{t.footer.tagline}</p>
            <p className="text-xs text-[#9C8D7B]">{addressDisplay}</p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E8C97F]">
              {t.footer.quickLinks}
            </p>
            <ul className="space-y-1.5">
              <li>
                <a href="#rooms" className="hover:text-white transition-colors">
                  {t.nav.rooms}
                </a>
              </li>
              <li>
                <a href="#dining" className="hover:text-white transition-colors">
                  {t.nav.dining}
                </a>
              </li>
              <li>
                <a href="#explore-harar" className="hover:text-white transition-colors">
                  {t.nav.explore}
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-white transition-colors">
                  {t.nav.gallery}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-xs">
            <p className="font-semibold uppercase tracking-wider text-[#E8C97F]">
              {t.footer.guestInfo}
            </p>
            <p>
              {t.welcome.checkInLabel}: {settings.checkInTime}
            </p>
            <p>
              {t.welcome.checkOutLabel}: {settings.checkOutTime}
            </p>
            <p>
              {t.welcome.quietHoursLabel}: {settings.quietHours}
            </p>
            <p>{t.welcome.alwaysOpen}</p>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-xs">
            <p className="font-semibold uppercase tracking-wider text-[#E8C97F]">
              {t.footer.managementAccess}
            </p>
            <button
              type="button"
              onClick={onOpenPortal}
              className="min-h-[48px] text-left text-sm font-medium text-white hover:text-[#E8C97F] transition-colors"
            >
              {t.footer.guestPortalLink}
            </button>
            <p className="text-[#9C8D7B] tabular-nums">{settings.phone}</p>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9C8D7B]">
          <p>
            © {new Date().getFullYear()} {t.footer.rights}
          </p>
          <p>Est. {settings.establishedYear} · 846J+PGX · Harar, Ethiopia</p>
        </div>
      </footer>
    </>
  );
}
