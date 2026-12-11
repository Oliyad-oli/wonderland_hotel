import { useEffect, useState } from 'react';
import { Menu, ShieldCheck, X } from 'lucide-react';
import type { Language, PublicUser } from '../types/hotel.ts';
import type { TranslationDictionary } from '../i18n/translations.ts';

interface NavbarProps {
  lang: Language;
  onToggleLang: (next: Language) => void;
  t: TranslationDictionary;
  currentUser: PublicUser | null;
  onOpenPortal: () => void;
  onBookNow: () => void;
}

const LANG_OPTIONS: Array<{ code: Language; label: string; name: string }> = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'am', label: 'አማ', name: 'Amharic' },
  { code: 'om', label: 'ORO', name: 'Afaan Oromoo' },
];

export function Navbar({
  lang,
  onToggleLang,
  t,
  currentUser,
  onOpenPortal,
  onBookNow,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { href: '#home', label: t.nav.home },
    { href: '#rooms', label: t.nav.rooms },
    { href: '#dining', label: t.nav.dining },
    { href: '#explore-harar', label: t.nav.explore },
    { href: '#gallery', label: t.nav.gallery },
    { href: '#contact', label: t.nav.contact },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#241714]/95 backdrop-blur-md border-b border-[#C59B43]/25 shadow-sm'
          : 'bg-gradient-to-b from-[#241714]/88 via-[#241714]/50 to-transparent'
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 h-14 md:h-20 flex items-center justify-between gap-2 sm:gap-5">
        {/* Brand Wordmark with Harari Arch + W Monogram */}
        <a
          href="#home"
          className="flex items-center gap-2 text-[#FAF6F0] whitespace-nowrap shrink-0 min-h-[48px] focus-visible:outline-2 focus-visible:outline-[#C59B43] rounded"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className="shrink-0 w-6 h-6 sm:w-7 sm:h-7"
          >
            <path
              d="M12 52V28C12 16.954 20.954 8 32 8C43.046 8 52 16.954 52 28V52"
              stroke="#C59B43"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path d="M9 52H55" stroke="#C59B43" strokeWidth="3.2" strokeLinecap="round" />
            <path
              d="M21 29L25.6 44L32 33L38.4 44L43 29"
              stroke="#FAF6F0"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-display text-[17px] sm:text-xl md:text-2xl font-semibold tracking-tight whitespace-nowrap">
            {t.brandName}
          </span>
        </a>

        {/* Primary Desktop Navigation */}
        <nav
          aria-label="Primary"
          className="hidden xl:flex items-center gap-5 text-sm font-medium text-[#EFE6D8]"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 py-2 border-b border-transparent hover:border-[#C59B43] hover:text-white transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop Controls: Trilingual Switcher, Portal & Book CTA */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Language selector"
            className="inline-flex items-center gap-2 rounded-lg border border-[#FAF6F0]/20 bg-[#1A100E]/60 p-1"
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onToggleLang(opt.code)}
                aria-pressed={lang === opt.code}
                aria-label={`Switch language to ${opt.name}`}
                className={`min-h-[40px] px-2.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  lang === opt.code
                    ? 'bg-[#C59B43] text-[#241714]'
                    : 'text-[#EFE6D8] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenPortal}
            className="min-h-[48px] inline-flex items-center gap-1.5 px-3 text-xs font-medium text-[#EFE6D8] hover:text-white border border-[#FAF6F0]/20 hover:border-[#C59B43]/70 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#C59B43]" aria-hidden="true" />
            <span>{currentUser ? currentUser.fullName.split(' ')[0] : t.nav.portal}</span>
          </button>

          <button
            type="button"
            onClick={onBookNow}
            className="min-h-[48px] px-5 text-xs font-semibold tracking-wide bg-[#9E3B24] hover:bg-[#822F1C] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            {t.nav.bookStay}
          </button>
        </div>

        {/* Mobile & Tablet Top Bar Controls */}
        <div className="flex xl:hidden items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Mobile language selector"
            className="lg:hidden inline-flex items-center gap-1.5"
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onToggleLang(opt.code)}
                aria-pressed={lang === opt.code}
                aria-label={`Switch language to ${opt.name}`}
                className={`min-h-[48px] min-w-[36px] px-2 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  lang === opt.code
                    ? 'bg-[#C59B43] text-[#241714]'
                    : 'text-[#FAF6F0] bg-[#FAF6F0]/10 border border-[#FAF6F0]/20'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center text-[#FAF6F0] hover:bg-white/10 rounded-lg transition-colors"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#241714] border-t border-[#C59B43]/25 px-4 py-5 space-y-4 shadow-2xl max-h-[82vh] overflow-y-auto">
          {/* Trilingual Language Switcher in Drawer */}
          <div className="space-y-2">
            <div
              role="group"
              aria-label="Drawer language selector"
              className="grid grid-cols-3 gap-2"
            >
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onToggleLang(opt.code)}
                  aria-pressed={lang === opt.code}
                  className={`min-h-[52px] px-2 py-1.5 flex flex-col items-center justify-center rounded-lg border transition-colors ${
                    lang === opt.code
                      ? 'bg-[#C59B43] text-[#241714] border-[#C59B43]'
                      : 'bg-[#2E1E1A] text-[#FAF6F0] border-[#FAF6F0]/15 hover:border-[#C59B43]/60'
                  }`}
                >
                  <span className="text-xs font-bold leading-tight">{opt.label}</span>
                  <span className="text-[11px] opacity-85 leading-tight mt-0.5 whitespace-nowrap">
                    {opt.code === 'en' ? 'English' : opt.code === 'am' ? 'አማርኛ' : 'Oromoo'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <nav aria-label="Mobile" className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="min-h-[48px] px-4 flex items-center text-sm font-medium text-[#FAF6F0] bg-[#2E1E1A]/60 hover:bg-[#2E1E1A] rounded-lg"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#about"
              onClick={() => setMobileOpen(false)}
              className="min-h-[48px] px-4 flex items-center text-sm font-medium text-[#FAF6F0] bg-[#2E1E1A]/60 hover:bg-[#2E1E1A] rounded-lg"
            >
              {t.nav.about}
            </a>
          </nav>

          <div className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenPortal();
              }}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 text-sm font-medium text-[#FAF6F0] border border-white/25 rounded-lg"
            >
              <ShieldCheck className="w-4 h-4 text-[#C59B43]" aria-hidden="true" />
              <span>{currentUser ? currentUser.fullName : t.nav.portal}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookNow();
              }}
              className="min-h-[48px] px-4 text-sm font-semibold bg-[#9E3B24] hover:bg-[#822F1C] text-white rounded-lg text-center"
            >
              {t.nav.bookStay}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
