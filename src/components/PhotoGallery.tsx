import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import {
  HOTEL_PHOTOS,
  getPhotoCaption,
  getPhotoTitle,
  type GalleryCategory,
} from '../data/hotelMedia.ts';
import type { TranslationDictionary } from '../i18n/translations.ts';
import type { Language } from '../types/hotel.ts';
import { HotelImage } from './HotelImage.tsx';

interface PhotoGalleryProps {
  lang: Language;
  t: TranslationDictionary;
}

const CATEGORIES: GalleryCategory[] = [
  'All',
  'Rooms',
  'Exterior & Lobby',
  'Dining & Wellness',
];

export function PhotoGallery({ lang, t }: PhotoGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const filteredPhotos =
    activeCategory === 'All'
      ? HOTEL_PHOTOS
      : HOTEL_PHOTOS.filter((p) => p.galleryCategory === activeCategory);

  const categoryLabel = (cat: GalleryCategory) => {
    switch (cat) {
      case 'All':
        return t.gallery.categories.all;
      case 'Rooms':
        return t.gallery.categories.rooms;
      case 'Exterior & Lobby':
        return t.gallery.categories.exteriorLobby;
      case 'Dining & Wellness':
        return t.gallery.categories.diningWellness;
    }
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filteredPhotos.length]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || lightboxIndex === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(deltaX) < 40) return;
    if (deltaX < 0) {
      setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length);
    } else {
      setLightboxIndex((lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length);
    }
  };

  const activePhoto = lightboxIndex !== null ? filteredPhotos[lightboxIndex] : null;

  return (
    <section id="gallery" className="py-14 md:py-24 bg-[#F2EAE0] border-y border-[#E2D6C6]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-lg space-y-2">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#9E3B24]">
              {t.gallery.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#241714]">
              {t.gallery.title}
            </h2>
            <p className="text-sm sm:text-base text-[#5C4E44]">{t.gallery.subtitle}</p>
          </div>

          {/* Interactive Filter Controls (>= 48px tap targets, >= 8px gaps) */}
          <div
            role="tablist"
            aria-label="Gallery category filter"
            className="flex flex-wrap items-center gap-2 shrink-0"
          >
            {CATEGORIES.map((cat) => {
              const count =
                cat === 'All'
                  ? HOTEL_PHOTOS.length
                  : HOTEL_PHOTOS.filter((p) => p.galleryCategory === cat).length;
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveCategory(cat);
                    setLightboxIndex(null);
                  }}
                  className={`min-h-[48px] px-3.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#241714] text-white border-[#241714] shadow-xs'
                      : 'bg-white text-[#4A3D36] border-[#DFD2C0] hover:border-[#9E3B24]'
                  }`}
                >
                  {categoryLabel(cat)} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* All 17 Real Hotel Photos Grid */}
        <div
          data-testid="gallery-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
        >
          {filteredPhotos.map((photo, index) => {
            const title = getPhotoTitle(photo, lang);
            const caption = getPhotoCaption(photo, lang);
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                aria-label={`Open ${title} in photo viewer`}
                className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-[#241714] border border-[#DDD0BC] text-left focus-visible:outline-2 focus-visible:outline-[#9E3B24]"
              >
                <HotelImage
                  src={photo.src}
                  alt={title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#1A100E]/90 via-[#241714]/45 to-transparent flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{title}</p>
                    <p className="text-xs text-[#E3D5C3] line-clamp-1">{caption}</p>
                  </div>
                  <Expand
                    className="w-4 h-4 text-[#E8C97F] shrink-0 opacity-85 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Touch-Swipeable Fullscreen Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={getPhotoTitle(activePhoto, lang)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-50 bg-[#160D0A]/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6 select-none"
        >
          <div className="flex items-center justify-between text-[#FAF6F0]">
            <div>
              <p className="text-xs sm:text-sm font-mono tabular-nums text-[#E8C97F]">
                {lightboxIndex + 1} / {filteredPhotos.length}
              </p>
              <p className="text-[11px] text-[#BFB09E] sm:hidden">{t.gallery.swipeHint}</p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label={t.gallery.closeLightbox}
              className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center gap-2 sm:gap-6 min-h-0 my-3">
            <button
              type="button"
              onClick={() =>
                setLightboxIndex(
                  (lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length
                )
              }
              aria-label={t.gallery.prevPhoto}
              className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <figure className="max-w-4xl max-h-full flex flex-col items-center min-w-0">
              <img
                src={activePhoto.src}
                alt={getPhotoTitle(activePhoto, lang)}
                referrerPolicy="no-referrer"
                className="max-h-[62vh] sm:max-h-[68vh] w-auto max-w-full object-contain rounded-lg shadow-2xl"
              />
              <figcaption className="mt-4 text-center max-w-2xl px-2">
                <p className="font-display text-xl sm:text-2xl font-semibold text-white">
                  {getPhotoTitle(activePhoto, lang)}
                </p>
                <p className="text-sm text-[#DED2C1] mt-1">
                  {getPhotoCaption(activePhoto, lang)}
                </p>
              </figcaption>
            </figure>

            <button
              type="button"
              onClick={() => setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)}
              aria-label={t.gallery.nextPhoto}
              className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
