import { useState } from 'react';
import { BedDouble, Check, Coffee, Info, Users } from 'lucide-react';
import { getPhotoById, getPhotoTitle } from '../data/hotelMedia.ts';
import { getLocalizedRoom, type TranslationDictionary } from '../i18n/translations.ts';
import type { Language, RatePlan, RoomCategory } from '../types/hotel.ts';
import { formatETB } from '../utils/bookingMath.ts';
import { HotelImage } from './HotelImage.tsx';

interface RoomsShowcaseProps {
  lang: Language;
  t: TranslationDictionary;
  categories: RoomCategory[];
  availableCounts: Record<string, number>;
  onSelectRoom: (categoryId: string, ratePlan: RatePlan) => void;
}

type RoomFilter = 'all' | 'solo' | 'doubleTwin' | 'suite';

export function RoomsShowcase({
  lang,
  t,
  categories,
  availableCounts,
  onSelectRoom,
}: RoomsShowcaseProps) {
  const [activePhotoByCat, setActivePhotoByCat] = useState<Record<string, string>>({});
  const [selectedRateByCat, setSelectedRateByCat] = useState<Record<string, RatePlan>>({});
  const [roomFilter, setRoomFilter] = useState<RoomFilter>('all');

  const filteredCategories = categories.filter((cat) => {
    if (roomFilter === 'solo') return cat.maxGuests === 1 || cat.id === 'cat-single';
    if (roomFilter === 'doubleTwin') {
      return cat.id === 'cat-double' || cat.id === 'cat-twin' || (cat.maxGuests >= 2 && cat.maxGuests <= 3);
    }
    if (roomFilter === 'suite') return cat.maxGuests >= 4 || cat.id === 'cat-suite';
    return true;
  });

  const filterButtons: Array<{ id: RoomFilter; label: string }> = [
    { id: 'all', label: t.rooms.filterAll },
    { id: 'solo', label: t.rooms.filterSolo },
    { id: 'doubleTwin', label: t.rooms.filterDoubleTwin },
    { id: 'suite', label: t.rooms.filterSuite },
  ];

  return (
    <section id="rooms" className="py-14 md:py-24 bg-[#FAF6F0]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#9E3B24]">
              {t.rooms.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#241714]">
              {t.rooms.title}
            </h2>
            <p className="text-sm sm:text-base text-[#5C4E44]">{t.rooms.subtitle}</p>
          </div>

          <div className="max-w-md flex items-start gap-2.5 text-xs text-[#5C4E44] bg-[#F2EAE0] border border-[#DFD2C0] rounded-lg px-4 py-3">
            <Info className="w-4 h-4 text-[#9E3B24] shrink-0 mt-0.5" aria-hidden="true" />
            <p>{t.rooms.rateNotice}</p>
          </div>
        </div>

        {/* Interactive Room Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter rooms by type or capacity"
          className="flex flex-wrap items-center gap-2 mb-8"
        >
          {filterButtons.map((btn) => {
            const active = roomFilter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRoomFilter(btn.id)}
                className={`min-h-[48px] px-4 text-xs sm:text-sm font-semibold rounded-lg border transition-colors ${
                  active
                    ? 'bg-[#241714] text-white border-[#241714]'
                    : 'bg-white text-[#4A3D36] border-[#DFD2C0] hover:border-[#9E3B24]'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7 sm:gap-8">
          {filteredCategories.map((cat) => {
            const galleryIds = [cat.imageId, ...cat.secondaryImageIds];
            const selectedPhotoId = activePhotoByCat[cat.id] || cat.imageId;
            const currentPhoto = getPhotoById(selectedPhotoId);
            const openCount = availableCounts[cat.id] ?? cat.totalUnits;
            const localized = getLocalizedRoom(cat, lang);
            const chosenRate: RatePlan = selectedRateByCat[cat.id] || 'freeCancellation';

            return (
              <article
                key={cat.id}
                className="bg-white border border-[#E2D6C6] rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs"
              >
                <div>
                  {/* Room Image + Authentic Thumbnail Switcher */}
                  <div className="relative aspect-[16/10] bg-[#EDE3D5] overflow-hidden">
                    <HotelImage
                      key={currentPhoto.src}
                      src={currentPhoto.src}
                      alt={localized.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {galleryIds.length > 1 && (
                    <div className="px-5 sm:px-6 pt-3 flex items-center gap-2 overflow-x-auto">
                      {galleryIds.map((pid) => {
                        const thumb = getPhotoById(pid);
                        const active = pid === selectedPhotoId;
                        return (
                          <button
                            key={pid}
                            type="button"
                            onClick={() =>
                              setActivePhotoByCat((prev) => ({ ...prev, [cat.id]: pid }))
                            }
                            aria-label={`View ${getPhotoTitle(thumb, lang)} for ${localized.name}`}
                            className={`min-w-[60px] min-h-[48px] w-16 h-12 rounded-md overflow-hidden border transition-opacity shrink-0 ${
                              active
                                ? 'border-[#9E3B24] ring-2 ring-[#9E3B24]/30 opacity-100'
                                : 'border-[#E2D6C6] opacity-75 hover:opacity-100'
                            }`}
                          >
                            <HotelImage
                              src={thumb.src}
                              alt={getPhotoTitle(thumb, lang)}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Room Title, Unboxed Metadata & Description */}
                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#6B5E55]">
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#9E3B24]" aria-hidden="true" />
                          {t.rooms.upToGuests} {cat.maxGuests}{' '}
                          {cat.maxGuests === 1 ? t.hero.guestSingular : t.hero.guestPlural}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="w-3.5 h-3.5 text-[#9E3B24]" aria-hidden="true" />
                          {localized.bedConfig}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {openCount} / {cat.totalUnits} {t.rooms.availableNow}
                        </span>
                      </div>

                      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#241714]">
                        {localized.name}
                      </h3>

                      <p className="text-xs font-medium text-[#8C6420] flex items-center gap-1.5">
                        <Coffee className="w-3.5 h-3.5 text-[#C59B43] shrink-0" aria-hidden="true" />
                        <span>{t.rooms.breakfastIncluded}</span>
                      </p>

                      <p className="text-sm text-[#5C4E44] leading-relaxed">
                        {localized.description}
                      </p>
                    </div>

                    {/* Facilities */}
                    <div className="pt-2 border-t border-[#EFE7DB]">
                      <p className="text-xs font-semibold text-[#5C4E44] mb-2">
                        {t.rooms.facilitiesTitle}
                      </p>
                      <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#3A2D28]">
                        {localized.facilities.map((facility) => (
                          <li key={facility} className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#9E3B24] shrink-0" aria-hidden="true" />
                            <span>{facility}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Selectable Reference Pricing & Reserve Action */}
                <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#EFE7DB] bg-[#FAF6F0] space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedRateByCat((prev) => ({ ...prev, [cat.id]: 'nonRefundable' }))
                      }
                      aria-pressed={chosenRate === 'nonRefundable'}
                      className={`min-h-[60px] p-3 rounded-lg border text-left transition-colors ${
                        chosenRate === 'nonRefundable'
                          ? 'bg-white border-[#9E3B24] ring-1 ring-[#9E3B24]'
                          : 'bg-white/80 border-[#DFD2C0] hover:border-[#9E3B24]/60'
                      }`}
                    >
                      <span className="block text-[11px] font-medium text-[#6B5E55]">
                        {t.rooms.nonRefundable}
                      </span>
                      <span className="block text-base sm:text-lg font-semibold text-[#241714] tabular-nums mt-0.5">
                        {formatETB(cat.nonRefundablePrice)}
                        <span className="text-xs font-normal text-[#6B5E55]">
                          {' '}
                          {t.rooms.perNight}
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedRateByCat((prev) => ({ ...prev, [cat.id]: 'freeCancellation' }))
                      }
                      aria-pressed={chosenRate === 'freeCancellation'}
                      className={`min-h-[60px] p-3 rounded-lg border text-left transition-colors ${
                        chosenRate === 'freeCancellation'
                          ? 'bg-white border-[#C59B43] ring-1 ring-[#C59B43]'
                          : 'bg-white/80 border-[#DFD2C0] hover:border-[#C59B43]/80'
                      }`}
                    >
                      <span className="block text-[11px] font-medium text-[#8C6420]">
                        {t.rooms.freeCancellation}
                      </span>
                      <span className="block text-base sm:text-lg font-semibold text-[#241714] tabular-nums mt-0.5">
                        {formatETB(cat.freeCancellationPrice)}
                        <span className="text-xs font-normal text-[#6B5E55]">
                          {' '}
                          {t.rooms.perNight}
                        </span>
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectRoom(cat.id, chosenRate)}
                    className="w-full min-h-[48px] px-4 bg-[#241714] hover:bg-[#9E3B24] text-white text-sm font-semibold rounded-lg transition-colors"
                  >
                    {t.rooms.reserveRoom} — {localized.name}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
