import { useState, type FormEvent } from 'react';
import { ArrowRight, Calendar, Search, Users } from 'lucide-react';
import { getLocalizedRoom, type TranslationDictionary } from '../i18n/translations.ts';
import { getPhotoById, getPhotoTitle } from '../data/hotelMedia.ts';
import type { Language, RoomCategory } from '../types/hotel.ts';

interface HeroSectionProps {
  lang: Language;
  t: TranslationDictionary;
  categories: RoomCategory[];
  initialCheckIn: string;
  initialCheckOut: string;
  onBookStay: () => void;
  onSearchAvailability: (params: {
    checkIn: string;
    checkOut: string;
    guests: number;
    roomCategoryId: string;
  }) => void;
}

export function HeroSection({
  lang,
  t,
  categories,
  initialCheckIn,
  initialCheckOut,
  onBookStay,
  onSearchAvailability,
}: HeroSectionProps) {
  // Hero Banner strictly uses unnamed.webp with fetchpriority="high"
  const heroPhoto = getPhotoById('jugol-gate-sunset');
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(2);
  const [roomCategoryId, setRoomCategoryId] = useState(categories[1]?.id || categories[0]?.id || '');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchAvailability({
      checkIn,
      checkOut,
      guests,
      roomCategoryId: roomCategoryId || categories[0]?.id || 'cat-double',
    });
  };

  return (
    <section
      id="home"
      className="relative min-h-[88vh] lg:min-h-screen flex flex-col justify-end pt-20 pb-8 md:pb-12 overflow-hidden bg-[#241714]"
    >
      {/* Real Wonderland Hotel / Jugol Avenue Photograph (unnamed.webp) */}
      <img
        src={heroPhoto.src}
        alt={getPhotoTitle(heroPhoto, lang)}
        fetchPriority="high"
        decoding="sync"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Contrast Scrim for Crisp Headline Legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#1A100E]/95 via-[#241714]/60 to-[#241714]/45"
      />

      <div className="relative z-10 max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-8 md:space-y-10">
        <div className="max-w-3xl space-y-4 sm:space-y-5">
          <p className="text-xs sm:text-sm font-medium tracking-wider uppercase text-[#E8C97F]">
            {t.hero.kicker}
          </p>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-[58px] font-semibold text-[#FAF6F0] leading-[1.08] tracking-tight">
            {t.hero.headline}
          </h1>

          <p className="text-base sm:text-lg text-[#EAE0D2] max-w-2xl leading-relaxed">
            {t.hero.subtext}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBookStay}
              className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#9E3B24] hover:bg-[#822F1C] text-white rounded-lg transition-colors whitespace-nowrap shadow-lg"
            >
              <span>{t.hero.bookYourStay}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <a
              href="#rooms"
              className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#FAF6F0]/12 hover:bg-[#FAF6F0]/20 text-[#FAF6F0] border border-[#FAF6F0]/35 rounded-lg backdrop-blur-sm transition-colors whitespace-nowrap"
            >
              <span>{t.hero.exploreRooms}</span>
            </a>
          </div>
        </div>

        {/* Thumb-Friendly Quick Availability Search Bar */}
        <form
          onSubmit={handleSubmit}
          aria-label="Search room availability"
          className="bg-[#FAF6F0] text-[#241714] rounded-xl shadow-2xl border border-[#DFD2C0] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 items-end"
        >
          <div>
            <label
              htmlFor="hero-checkin"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#5C4E44] mb-1.5"
            >
              <Calendar className="w-3.5 h-3.5 text-[#9E3B24]" aria-hidden="true" />
              <span>{t.hero.checkIn}</span>
            </label>
            <input
              id="hero-checkin"
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              required
              className="w-full min-h-[48px] px-3 text-sm bg-white border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
            />
          </div>

          <div>
            <label
              htmlFor="hero-checkout"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#5C4E44] mb-1.5"
            >
              <Calendar className="w-3.5 h-3.5 text-[#9E3B24]" aria-hidden="true" />
              <span>{t.hero.checkOut}</span>
            </label>
            <input
              id="hero-checkout"
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              required
              className="w-full min-h-[48px] px-3 text-sm bg-white border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
            />
          </div>

          <div>
            <label
              htmlFor="hero-guests"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#5C4E44] mb-1.5"
            >
              <Users className="w-3.5 h-3.5 text-[#9E3B24]" aria-hidden="true" />
              <span>{t.hero.guests}</span>
            </label>
            <select
              id="hero-guests"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full min-h-[48px] px-3 text-sm bg-white border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
            >
              {[1, 2, 3, 4].map((count) => (
                <option key={count} value={count}>
                  {count} {count === 1 ? t.hero.guestSingular : t.hero.guestPlural}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="hero-roomtype"
              className="block text-xs font-semibold text-[#5C4E44] mb-1.5"
            >
              {t.hero.roomType}
            </label>
            <select
              id="hero-roomtype"
              value={roomCategoryId}
              onChange={(e) => setRoomCategoryId(e.target.value)}
              className="w-full min-h-[48px] px-3 text-sm bg-white border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {getLocalizedRoom(cat, lang).name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="min-h-[48px] px-5 inline-flex items-center justify-center gap-2 bg-[#241714] hover:bg-[#9E3B24] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>{t.hero.searchAvailability}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
