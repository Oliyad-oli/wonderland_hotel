import { Coffee, Croissant, Flame, Utensils } from 'lucide-react';
import { getPhotoById } from '../data/hotelMedia.ts';
import { getLocalizedService, type TranslationDictionary } from '../i18n/translations.ts';
import type { HotelService, Language } from '../types/hotel.ts';
import { HotelImage } from './HotelImage.tsx';

interface DiningAndWellnessProps {
  lang: Language;
  t: TranslationDictionary;
  services: HotelService[];
}

export function DiningAndWellness({ lang, t, services }: DiningAndWellnessProps) {
  const banquetPhoto = getPhotoById('restaurant-banquet-hall');
  const dishPhoto = getPhotoById('dining-harari-chicken-rice');
  const steamPhoto = getPhotoById('bathroom-steam-cabin');
  const lobbyCafePhoto = getPhotoById('lobby-reception');

  const restaurant = getLocalizedService(
    services.find((s) => s.id === 'srv-restaurant'),
    lang
  );
  const cafe = getLocalizedService(
    services.find((s) => s.id === 'srv-cafe'),
    lang
  );
  const breakfast = getLocalizedService(
    services.find((s) => s.id === 'srv-breakfast'),
    lang
  );
  const wellness = getLocalizedService(
    services.find((s) => s.id === 'srv-wellness'),
    lang
  );

  const cards = [
    {
      icon: Utensils,
      photo: dishPhoto,
      title: restaurant?.title || 'Wonderland Restaurant & Bar',
      hours: restaurant?.hours || '06:30 – 22:30 Daily',
      note: restaurant?.priceNote || 'A la carte & Group Dining',
      description: restaurant?.description || '',
    },
    {
      icon: Coffee,
      photo: lobbyCafePhoto,
      title: cafe?.title || 'Ground-Floor Harari Coffee & Cafe',
      hours: cafe?.hours || '06:00 – 21:00 Daily',
      note: cafe?.priceNote || 'Coffee & Fresh Juices',
      description: cafe?.description || '',
    },
    {
      icon: Croissant,
      photo: banquetPhoto,
      title: breakfast?.title || 'Complimentary Daily Buffet Breakfast',
      hours: breakfast?.hours || '06:30 – 10:00 Daily',
      note: breakfast?.priceNote || 'Included with Stay',
      description: breakfast?.description || '',
    },
    {
      icon: Flame,
      photo: steamPhoto,
      title: wellness?.title || 'Steam Room & Sauna',
      hours: wellness?.hours || '08:00 – 21:00 Daily',
      note: wellness?.priceNote || 'Wellness & Hydro-Shower',
      description: wellness?.description || '',
    },
  ];

  return (
    <section id="dining" className="py-14 md:py-24 bg-[#241714] text-[#FAF6F0]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 sm:mb-12 space-y-2">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#E8C97F]">
            {t.dining.kicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-white">
            {t.dining.title}
          </h2>
          <p className="text-sm sm:text-base text-[#DED2C1]">{t.dining.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.title}
                className="bg-[#2F1F1B] border border-[#C59B43]/25 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
              >
                <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto min-h-[210px] bg-[#1A100E]">
                  <HotelImage
                    src={card.photo.src}
                    alt={card.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#E8C97F]">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="tabular-nums">{card.hours}</span>
                      <span aria-hidden="true">·</span>
                      <span>{card.note}</span>
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-white">
                      {card.title}
                    </h3>
                    <p className="text-sm text-[#DED2C1] leading-relaxed">{card.description}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
