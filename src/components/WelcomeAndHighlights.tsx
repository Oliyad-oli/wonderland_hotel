import {
  ArrowUpRight,
  BedDouble,
  Coffee,
  Croissant,
  Flame,
  Plane,
  Shirt,
  Utensils,
  Wifi,
} from 'lucide-react';
import { getPhotoById, getPhotoCaption, getPhotoTitle } from '../data/hotelMedia.ts';
import type { TranslationDictionary } from '../i18n/translations.ts';
import type { HotelContentSettings, Language } from '../types/hotel.ts';
import { HotelImage } from './HotelImage.tsx';

interface WelcomeAndHighlightsProps {
  lang: Language;
  t: TranslationDictionary;
  settings: HotelContentSettings;
}

const HIGHLIGHT_ICONS = [
  BedDouble,
  Croissant,
  Utensils,
  Coffee,
  Flame,
  Wifi,
  Shirt,
  Plane,
];

export function WelcomeAndHighlights({ lang, t, settings }: WelcomeAndHighlightsProps) {
  const lobbyPhoto = getPhotoById('lobby-reception');

  return (
    <>
      {/* Welcome Section */}
      <section className="py-14 md:py-24 bg-[#FAF6F0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#9E3B24]">
                  {t.welcome.kicker}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#241714] leading-tight">
                  {t.welcome.title}
                </h2>
              </div>

              {/* Clean unboxed typographic metadata (no pill spam) */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#6B5E55]">
                <span>{t.welcome.establishedBadge}</span>
                <span aria-hidden="true">·</span>
                <span>{t.welcome.capacityBadge}</span>
                <span aria-hidden="true">·</span>
                <span>{t.welcome.locationBadge}</span>
              </div>

              <p className="text-base text-[#3A2D28] leading-relaxed">{t.welcome.body}</p>

              {/* Essential Guest Policy Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#E2D6C6]">
                <div>
                  <p className="text-xs text-[#736459]">{t.welcome.checkInLabel}</p>
                  <p className="text-sm font-semibold text-[#241714] tabular-nums">
                    {settings.checkInTime}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#736459]">{t.welcome.checkOutLabel}</p>
                  <p className="text-sm font-semibold text-[#241714] tabular-nums">
                    {settings.checkOutTime}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#736459]">{t.welcome.quietHoursLabel}</p>
                  <p className="text-sm font-semibold text-[#241714] tabular-nums">
                    {settings.quietHours}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#736459]">{t.welcome.availabilityLabel}</p>
                  <p className="text-sm font-semibold text-[#241714]">{t.welcome.alwaysOpen}</p>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href="#about"
                  className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#241714] border border-[#241714] hover:bg-[#241714] hover:text-white rounded-lg transition-colors"
                >
                  <span>{t.welcome.discoverMore}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-[#E2D6C6] shadow-sm bg-[#EDE3D5]">
                <HotelImage
                  src={lobbyPhoto.src}
                  alt={getPhotoTitle(lobbyPhoto, lang)}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#1A100E]/90 via-[#241714]/45 to-transparent">
                  <p className="text-sm font-semibold text-[#FAF6F0]">
                    {getPhotoTitle(lobbyPhoto, lang)}
                  </p>
                  <p className="text-xs text-[#E4D7C5] mt-0.5">
                    {getPhotoCaption(lobbyPhoto, lang)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guest Amenities & Services */}
      <section className="py-14 md:py-20 bg-[#F2EAE0] border-y border-[#E2D6C6]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 space-y-2">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#9E3B24]">
              {t.highlights.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#241714]">
              {t.highlights.title}
            </h2>
            <p className="text-sm sm:text-base text-[#5C4E44]">{t.highlights.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {t.highlights.items.map((item, idx) => {
              const Icon = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
              return (
                <div
                  key={item.title}
                  className="bg-[#FAF6F0] border border-[#DFD2C0] rounded-xl p-6 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#9E3B24]/10 text-[#9E3B24] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#241714] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#5C4E44] leading-relaxed">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
