import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, ShieldCheck, X } from 'lucide-react';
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

const LANG_OPTIONS: Array<{ code: Language; label: string; compactLabel: string }> = [
  { code: 'en', label: 'English', compactLabel: 'EN' },
  { code: 'am', label: 'አማርኛ', compactLabel: 'አማ' },
  { code: 'om', label: 'Afaan Oromoo', compactLabel: 'OM' },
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
  const [languageOpen, setLanguageOpen] = useState(false);
  const languageMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!languageMenuRef.current?.contains(event.target as Node)) {
        setLanguageOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLanguageOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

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
              className="whitespace-nowrap shrink-0 py-3 border-b border-transparent hover:border-[#C59B43] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#C59B43]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div
            ref={languageMenuRef}
            className="relative"
            onMouseEnter={() => {
              if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                setLanguageOpen(true);
              }
            }}
            onMouseLeave={() => {
              if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                setLanguageOpen(false);
              }
            }}
          >
            <button
              type="button"
              onClick={() =>
                setLanguageOpen((open) =>
                  window.matchMedia('(hover: hover) and (pointer: fine)').matches
                    ? true
                    : !open
                )
              }
              aria-label="Select language"
              aria-haspopup="menu"
              aria-expanded={languageOpen}
              className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center gap-1 px-2 sm:px-3 text-xs font-semibold text-[#FAF6F0] bg-[#1A100E]/60 border border-[#FAF6F0]/25 hover:border-[#C59B43]/70 hover:bg-[#1A100E]/85 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#C59B43]"
            >
              <span>{LANG_OPTIONS.find((option) => option.code === lang)?.compactLabel ?? 'EN'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${languageOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
            {languageOpen && (
              <div
                role="menu"
                aria-label="Choose language"
                className="absolute right-0 top-full min-w-40 pt-2"
              >
                <div className="overflow-hidden rounded-lg border border-[#FAF6F0]/15 bg-[#241714] p-1.5 shadow-xl">
                  {LANG_OPTIONS.map((option) => (
                    <button
                      key={option.code}
                      type="button"
                      role="menuitemradio"
                      aria-checked={lang === option.code}
                      onClick={() => {
                        onToggleLang(option.code);
                        setLanguageOpen(false);
                      }}
                      className={`min-h-[44px] w-full rounded-md px-3 text-left text-sm font-medium transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#C59B43] ${
                        lang === option.code ? 'text-[#E8C97F]' : 'text-[#FAF6F0]'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenPortal}
            className="hidden lg:inline-flex min-h-[48px] items-center gap-1.5 px-3 text-xs font-medium text-[#EFE6D8] hover:text-white border border-[#FAF6F0]/20 hover:border-[#C59B43]/70 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C59B43]"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#C59B43]" aria-hidden="true" />
            <span>{currentUser ? currentUser.fullName.split(' ')[0] : t.nav.portal}</span>
          </button>

          <button
            type="button"
            onClick={onBookNow}
            className="hidden lg:inline-flex min-h-[48px] items-center px-5 text-xs font-semibold tracking-wide bg-[#9E3B24] hover:bg-[#822F1C] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-2 focus-visible:outline-[#C59B43]"
          >
            {t.nav.bookStay}
          </button>
        </div>

        {/* Mobile & Tablet Navigation Toggle */}
        <button
          className="xl:hidden min-h-[48px] min-w-[48px] inline-flex items-center justify-center text-[#FAF6F0] hover:bg-white/10 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#C59B43]"
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#241714] border-t border-[#C59B43]/25 px-4 py-5 space-y-4 shadow-2xl max-h-[82vh] overflow-y-auto">
          <nav aria-label="Mobile" className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="min-h-[48px] px-4 flex items-center text-sm font-medium text-[#FAF6F0] bg-[#2E1E1A]/60 hover:bg-[#2E1E1A] rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#C59B43]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#about"
              onClick={() => setMobileOpen(false)}
              className="min-h-[48px] px-4 flex items-center text-sm font-medium text-[#FAF6F0] bg-[#2E1E1A]/60 hover:bg-[#2E1E1A] rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#C59B43]"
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
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 text-sm font-medium text-[#FAF6F0] border border-white/25 hover:border-[#C59B43]/70 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#C59B43]"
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
              className="min-h-[48px] px-4 text-sm font-semibold bg-[#9E3B24] hover:bg-[#822F1C] text-white rounded-lg text-center transition-colors focus-visible:outline-2 focus-visible:outline-[#C59B43]"
            >
              {t.nav.bookStay}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
