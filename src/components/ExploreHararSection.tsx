import { useState } from 'react';
import { Compass, ExternalLink, MapPin, Navigation, Plane } from 'lucide-react';
import { getPhotoById, getPhotoCaption, getPhotoTitle } from '../data/hotelMedia.ts';
import { pickLang, type TranslationDictionary } from '../i18n/translations.ts';
import type { Language } from '../types/hotel.ts';
import { HotelImage } from './HotelImage.tsx';

interface ExploreHararSectionProps {
  lang: Language;
  t: TranslationDictionary;
}

interface HararLandmark {
  id: string;
  name: string;
  nameAm: string;
  nameOm: string;
  shortLabel: string;
  shortLabelAm: string;
  shortLabelOm: string;
  distance: string;
  walkTime: string;
  walkTimeAm: string;
  walkTimeOm: string;
  summary: string;
  summaryAm: string;
  summaryOm: string;
  directions: string;
  directionsAm: string;
  directionsOm: string;
  x: number;
  y: number;
  isHotel?: boolean;
}

const HARAR_LANDMARKS: HararLandmark[] = [
  {
    id: 'wonderland',
    name: 'Wonderland Hotel (846J+PGX)',
    nameAm: 'ዎንደርላንድ ሆቴል (846J+PGX)',
    nameOm: 'Hoteela Waandarlaand (846J+PGX)',
    shortLabel: 'Wonderland Hotel',
    shortLabelAm: 'ዎንደርላንድ ሆቴል',
    shortLabelOm: 'Waandarlaand',
    distance: '0 m',
    walkTime: 'Charleville Ave · Amir Mahfuz St',
    walkTimeAm: 'ቻርልቪል አቬኑ · አሚር ማህፉዝ ጎዳና',
    walkTimeOm: 'Charleville Ave · Daandii Amiir Mahfuuz',
    summary:
      "Centered at 846J+PGX directly opposite the Harari Regional President's Office, 50 meters outside the historic Jugol entrance.",
    summaryAm: 'በ846J+PGX ከሐረሪ ክልል ፕሬዚዳንት ጽ/ቤት ፊት ለፊት፣ ከጁጎል በር 50 ሜትር ርቀት ላይ።',
    summaryOm:
      'Bakka 846J+PGX fuuldura Waajjira Pireezidaantii Naannoo Harariitti, Karra Jugol irraa meetira 50 fagaata.',
    directions: '24-hour front desk, free private parking, and tour assistance right in our lobby.',
    directionsAm: '24 ሰዓት እንግዳ መቀበያ፣ ነጻ የግል መኪና ማቆሚያ እና የጉብኝት መረጃ በሎቢ ውስጥ ይገኛል።',
    directionsOm: 'Simannaan sa’aatii 24, dhaabbiin konkolaataa bilisaa fi gargaarsi daawwannaa loobii keessatti argama.',
    x: 24,
    y: 54,
    isHotel: true,
  },
  {
    id: 'presidents-office',
    name: "Harari Regional President's Office",
    nameAm: 'የሐረሪ ክልል ፕሬዚዳንት ጽ/ቤት',
    nameOm: 'Waajjira Pireezidaantii Naannoo Hararii',
    shortLabel: "President's Office",
    shortLabelAm: 'ፕሬዚዳንት ጽ/ቤት',
    shortLabelOm: 'Waajjira Pireezidaantii',
    distance: '20 m',
    walkTime: '1 min walk across avenue',
    walkTimeAm: '1 ደቂቃ ከሆቴሉ ማዶ',
    walkTimeOm: 'Daqiiqaa 1 miilaan gamana',
    summary: 'Civic landmark situated directly across Amir Mahfuz Street from Wonderland Hotel.',
    summaryAm: 'ከዎንደርላንድ ሆቴል በአሚር ማህፉዝ ጎዳና ማዶ የሚገኝ ዋና የክልሉ መስሪያ ቤት።',
    summaryOm: 'Waajjira naannoo kan Daandii Amiir Mahfuuz irra fuuldura Hoteela Waandarlaanditti argamu.',
    directions: 'Directly opposite our main entrance along Charleville Avenue.',
    directionsAm: 'ከሆቴሉ ዋና መግቢያ በቀጥታ ማዶ ላይ ይገኛል።',
    directionsOm: 'Balbala hoteela keenyaa fuuldura kallattiin argama.',
    x: 24,
    y: 25,
  },
  {
    id: 'harar-gate',
    name: 'Harar Gate (Jugol Entrance)',
    nameAm: 'የሐረር በር (የጁጎል መግቢያ)',
    nameOm: 'Karra Harar (Balbala Jugol)',
    shortLabel: 'Harar Gate',
    shortLabelAm: 'የሐረር በር',
    shortLabelOm: 'Karra Harar',
    distance: '50 m',
    walkTime: '1 min walk east',
    walkTimeAm: '1 ደቂቃ ወደ ምስራቅ',
    walkTimeOm: 'Daqiiqaa 1 gara bahaatti',
    summary:
      'Iconic crenelated gateway marking the entrance into the fortified 16th-century Jugol Old City.',
    summaryAm: 'ወደ ታሪካዊው የጁጎል ግንብ የሚያስገባው ታዋቂው የሐረር በር።',
    summaryOm: 'Karra seena-qabeessa jaarraa 16ffaa magaalaa dallaa Jugol keessa nama galchu.',
    directions: 'Walk 50 meters straight east down Charleville Avenue from the hotel rose monument.',
    directionsAm: 'ከሆቴሉ ፊት ለፊት በቻርልቪል አቬኑ ወደ ምስራቅ 50 ሜትር ይራመዱ።',
    directionsOm: 'Siidaa abaaboo hoteela fuulduraa irraa gara bahaatti meetira 50 qajeelaa deemaa.',
    x: 47,
    y: 50,
  },
  {
    id: 'jugol-city',
    name: 'Historic Jugol Old City & Traditional Houses',
    nameAm: 'ታሪካዊው ጁጎል እና ባህላዊ የሐረሪ ቤቶች',
    nameOm: 'Magaalaa Durii Jugol fi Manneen Aadaa',
    shortLabel: 'Jugol Old City',
    shortLabelAm: 'የጁጎል ጥንታዊ ከተማ',
    shortLabelOm: 'Magaalaa Jugol',
    distance: '120 m',
    walkTime: '2 min walk',
    walkTimeAm: '2 ደቂቃ የእግር ጉዞ',
    walkTimeOm: 'Daqiiqaa 2 miilaan',
    summary:
      'UNESCO World Heritage walled town famed for winding alleyways, shrines, mosques, and vibrant Ge Gar Harari homes.',
    summaryAm: 'በዩኔስኮ የተመዘገበው ጥንታዊ የጁጎል ከተማ፣ ጠባብ መንገዶች እና ውብ ባህላዊ የሐረሪ ቤቶች።',
    summaryOm:
      'Magaalaa dallaa UNESCO’n galmoofte kan daandii dhiphoo, masjiidotaa fi manneen aadaa Ge Gar Harariin beekamtu.',
    directions: 'Pass through Harar Gate and continue into the pedestrian heritage lanes.',
    directionsAm: 'በሐረር በር አልፈው ወደ ታሪካዊው የእግር መንገድ ይግቡ።',
    directionsOm: 'Karra Harar keessa dabartanii daandii hambaalee seenaa hordofaa.',
    x: 71,
    y: 44,
  },
  {
    id: 'ras-makonnen',
    name: 'Ras Makonnen Statue & Square',
    nameAm: 'የራስ መኮንን ሐውልት እና አደባባይ',
    nameOm: 'Siidaa fi Addabaabayii Raas Makonnin',
    shortLabel: 'Ras Makonnen Sq.',
    shortLabelAm: 'ራስ መኮንን አደባባይ',
    shortLabelOm: 'Raas Makonnin',
    distance: '300 m',
    walkTime: '4 min walk',
    walkTimeAm: '4 ደቂቃ የእግር ጉዞ',
    walkTimeOm: 'Daqiiqaa 4 miilaan',
    summary:
      'Historic civic roundabout celebrating Harar’s architectural crossroads and lively evening promenade.',
    summaryAm: 'የሐረር ታሪካዊ አደባባይ እና ምሽት ላይ ደማቅ እንቅስቃሴ የሚታይበት ስፍራ።',
    summaryOm: 'Addabaabayii seena-qabeessa Harar kan galgala sochii ho’aan itti mul’atu.',
    directions: 'Walk west along Amir Mahfuz Street past the main commercial plaza.',
    directionsAm: 'በአሚር ማህፉዝ ጎዳና ወደ ምዕራብ 4 ደቂቃ ይራመዱ።',
    directionsOm: 'Daandii Amiir Mahfuuz qabattanii gara dhihaatti daqiiqaa 4 deemaa.',
    x: 20,
    y: 74,
  },
  {
    id: 'sherif-museum',
    name: 'Sherif Harar City Museum',
    nameAm: 'የሸሪፍ ሐረር ከተማ ሙዚየም',
    nameOm: 'Muuziyamii Magaalaa Shariif Harar',
    shortLabel: 'Sherif Museum',
    shortLabelAm: 'ሸሪፍ ሙዚየም',
    shortLabelOm: 'Muuziyamii Shariif',
    distance: '450 m',
    walkTime: '6 min walk',
    walkTimeAm: '6 ደቂቃ የእግር ጉዞ',
    walkTimeOm: 'Daqiiqaa 6 miilaan',
    summary:
      'Extraordinary heritage collection preserving Harari manuscripts, traditional basketry, coins, and royal artifacts.',
    summaryAm: 'ጥንታዊ የሐረሪ ብራና መጻሕፍት፣ ቅርሶች፣ ሳንቲሞች እና ባህላዊ ዕቃዎች የሚገኙበት ሙዚየም።',
    summaryOm: 'Kitaabota durii Harar, qodaa aadaa, saantimootaa fi hambaalee seenaa hedduu kan qabatu.',
    directions: 'Enter Jugol Gate and follow the signed heritage trail near Ras Tafari’s former residence.',
    directionsAm: 'በጁጎል በር ገብተው የሙዚየሙን አቅጣጫ ምልክት ይከተሉ።',
    directionsOm: 'Karra Jugol erga seentanii mallattoo kallattii muuziyamii hordofaa.',
    x: 73,
    y: 27,
  },
  {
    id: 'local-markets',
    name: 'Jugol Spice, Basketry & Coffee Markets',
    nameAm: 'የጁጎል ቅመማ ቅመም፣ ቅርጫት እና የቡና ገበያ',
    nameOm: 'Gabaa Qimamii, Guuboo fi Buna Jugol',
    shortLabel: 'Jugol Markets',
    shortLabelAm: 'የጁጎል ገበያዎች',
    shortLabelOm: 'Gabaa Jugol',
    distance: '550 m',
    walkTime: '7 min walk',
    walkTimeAm: '7 ደቂቃ የእግር ጉዞ',
    walkTimeOm: 'Daqiiqaa 7 miilaan',
    summary:
      'Colorful lanes offering hand-woven Harari baskets, roasted local coffee beans, spices, and textiles.',
    summaryAm: 'በእጅ የተሰሩ የሐረሪ ቅርጫቶች፣ የሐረር ቡና፣ ቅመማ ቅመም እና ባህላዊ አልባሳት የሚሸጡበት ገበያ።',
    summaryOm: 'Gabaa guuboo aadaa harkaan hojjetamu, buna Harar, qimamiifi uffata aadaa itti argattan.',
    directions: 'Continue past Faras Magala Square inside Jugol to explore the open markets.',
    directionsAm: 'ከፈረስ መጋላ አደባባይ ቀጥሎ ወደ ገበያው ይግቡ።',
    directionsOm: 'Addabaabayii Faras Magaalaa bira dabartanii gabaa banaa seenaa.',
    x: 60,
    y: 74,
  },
  {
    id: 'hyena-feeding',
    name: 'Traditional Hyena Feeding Experience',
    nameAm: 'ባህላዊው የጅብ ማብላት ትርኢት',
    nameOm: 'Aadaa Waraabessa Nyaachisuu',
    shortLabel: 'Hyena Feeding',
    shortLabelAm: 'የጅብ ማብላት',
    shortLabelOm: 'Waraabessa Nyaachisuu',
    distance: '1.2 km',
    walkTime: '5 min drive / 15 min walk',
    walkTimeAm: '5 ደቂቃ በመኪና / 15 ደቂቃ በእግር',
    walkTimeOm: 'Daqiiqaa 5 konkolaataan / 15 miilaan',
    summary:
      'Harar’s centuries-old evening tradition outside the eastern Jugol walls where keepers hand-feed spotted hyenas.',
    summaryAm: 'ከጁጎል ግንብ ውጭ በየምሽቱ የሚካሄደው የሐረር ታዋቂ ባህላዊ የጅብ ማብላት ትርኢት።',
    summaryOm: 'Aadaa durii Harar kan galgala galgala dallaa Jugol gama bahaatti geggeeffamu.',
    directions: 'Our front desk arranges trusted evening transport after dusk.',
    directionsAm: 'እንግዳ መቀበያችን ምሽት ላይ አስተማማኝ መጓጓዣ እና መሪ ያዘጋጅልዎታል።',
    directionsOm: 'Simannaan keenya galgala geejjiba amanamaa isiniif qopheessa.',
    x: 80,
    y: 62,
  },
];

export function ExploreHararSection({ lang, t }: ExploreHararSectionProps) {
  const [selectedId, setSelectedId] = useState<string>('wonderland');
  const hotelExteriorPhoto = getPhotoById('exterior-golden-hour');
  const selected = HARAR_LANDMARKS.find((l) => l.id === selectedId) || HARAR_LANDMARKS[0];
  const culturalCards = HARAR_LANDMARKS.filter((l) => !l.isHotel);

  return (
    <section id="explore-harar" className="py-14 md:py-24 bg-[#FAF6F0]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
        {/* Intro + Real Wonderland Hotel Golden Hour Photo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#9E3B24]">
              {t.explore.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#241714] leading-tight">
              {t.explore.title}
            </h2>
            <p className="text-base text-[#3A2D28] leading-relaxed">{t.explore.subtitle}</p>

            {/* Dire Dawa Transfer Card */}
            <div className="bg-[#F2EAE0] border border-[#DFD2C0] rounded-xl p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-[#241714] text-[#E8C97F] flex items-center justify-center shrink-0">
                <Plane className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#241714]">
                  {t.explore.airportBannerTitle}
                </h3>
                <p className="text-sm text-[#5C4E44]">{t.explore.airportBannerBody}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[300px] max-h-[440px] rounded-2xl overflow-hidden border border-[#E2D6C6] bg-[#241714]">
              <HotelImage
                src={hotelExteriorPhoto.src}
                alt={getPhotoTitle(hotelExteriorPhoto, lang)}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#1A100E]/90 via-[#241714]/45 to-transparent">
                <p className="text-sm font-semibold text-white">
                  {getPhotoTitle(hotelExteriorPhoto, lang)}
                </p>
                <p className="text-xs text-[#E4D7C5] mt-0.5">
                  {getPhotoCaption(hotelExteriorPhoto, lang)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Harar Heritage & Location Map (Centered on 846J+PGX) */}
        <div className="bg-white border border-[#E2D6C6] rounded-2xl p-5 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono font-medium text-[#9E3B24] mb-1">
                {t.explore.plusCodeLabel}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#241714]">
                {t.explore.mapTitle}
              </h3>
              <p className="text-sm text-[#5C4E44] mt-1">{t.explore.mapHint}</p>
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=846J%2BPGX+Harar+Ethiopia"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-[#241714] border border-[#D4C5B0] hover:border-[#9E3B24] hover:text-[#9E3B24] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.explore.openInMaps}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Interactive Vector Map Canvas */}
            <div className="lg:col-span-7 relative min-h-[320px] sm:min-h-[350px] rounded-xl overflow-hidden border border-[#DFD2C0] bg-[#EFE6D6]">
              <svg
                viewBox="0 0 100 90"
                className="w-full h-full min-h-[320px] sm:min-h-[350px]"
                role="img"
                aria-label="Map centered at 846J+PGX Charleville Ave Harar showing Wonderland Hotel and Jugol landmarks"
              >
                <rect x="0" y="0" width="100" height="90" fill="#F3ECE0" />
                <path
                  d="M47 16 Q75 10 92 32 Q95 62 76 80 Q50 84 46 60 Z"
                  fill="#E5D6BE"
                  stroke="#C59B43"
                  strokeWidth="0.7"
                  strokeDasharray="2 1.2"
                />
                <text
                  x="69"
                  y="11"
                  fontSize="3.0"
                  fill="#7D5B22"
                  fontWeight="600"
                  textAnchor="middle"
                >
                  JUGOL WALLED OLD CITY (UNESCO)
                </text>

                <path
                  d="M8 70 Q24 54 47 50 L71 44"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <path
                  d="M8 70 Q24 54 47 50 L71 44"
                  fill="none"
                  stroke="#8C7B6B"
                  strokeWidth="0.5"
                  strokeDasharray="1.5 1.5"
                />
                <text x="24" y="39" fontSize="2.5" fill="#5C4E44" fontWeight="600" textAnchor="middle">
                  846J+PGX · Charleville Ave
                </text>

                {!selected.isHotel && (
                  <line
                    x1="24"
                    y1="54"
                    x2={selected.x}
                    y2={selected.y}
                    stroke="#9E3B24"
                    strokeWidth="0.9"
                    strokeDasharray="1.8 1.2"
                  />
                )}
              </svg>

              {/* Accessible Interactive Pin Buttons */}
              {HARAR_LANDMARKS.map((lm) => {
                const isSelected = lm.id === selected.id;
                const lmName = pickLang(lang, lm.name, lm.nameAm, lm.nameOm);
                const lmShort = pickLang(lang, lm.shortLabel, lm.shortLabelAm, lm.shortLabelOm);
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => setSelectedId(lm.id)}
                    style={{ left: `${lm.x}%`, top: `${lm.y}%` }}
                    aria-pressed={isSelected}
                    aria-label={`${lmName} (${lm.distance})`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] sm:min-h-[34px] px-2.5 py-1 rounded-md text-xs font-semibold shadow-sm transition-transform flex items-center justify-center gap-1 whitespace-nowrap ${
                      lm.isHotel
                        ? 'bg-[#241714] text-[#E8C97F] border border-[#C59B43] z-20 scale-105'
                        : isSelected
                          ? 'bg-[#9E3B24] text-white border border-white z-20 scale-105'
                          : 'bg-white/95 text-[#241714] border border-[#C8B9A3] hover:border-[#9E3B24] z-10'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">{lmShort}</span>
                  </button>
                );
              })}
            </div>

            {/* Selected Landmark Details Panel */}
            <div className="lg:col-span-5 bg-[#FAF6F0] border border-[#E2D6C6] rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#9E3B24]">
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span className="tabular-nums">{selected.distance}</span>
                  <span aria-hidden="true">·</span>
                  <span>{pickLang(lang, selected.walkTime, selected.walkTimeAm, selected.walkTimeOm)}</span>
                </div>

                <h4 className="font-display text-2xl font-semibold text-[#241714]">
                  {pickLang(lang, selected.name, selected.nameAm, selected.nameOm)}
                </h4>

                <p className="text-sm text-[#3A2D28] leading-relaxed">
                  {pickLang(lang, selected.summary, selected.summaryAm, selected.summaryOm)}
                </p>

                <div className="pt-3 border-t border-[#E4D8C7]">
                  <p className="text-xs font-semibold text-[#5C4E44] flex items-center gap-1.5 mb-1">
                    <Navigation className="w-3.5 h-3.5 text-[#9E3B24]" aria-hidden="true" />
                    <span>{t.explore.directionsLabel}</span>
                  </p>
                  <p className="text-sm text-[#5C4E44]">
                    {pickLang(
                      lang,
                      selected.directions,
                      selected.directionsAm,
                      selected.directionsOm
                    )}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {HARAR_LANDMARKS.map((lm) => (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => setSelectedId(lm.id)}
                    className={`min-h-[48px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      lm.id === selected.id
                        ? 'bg-[#241714] text-white border-[#241714]'
                        : 'bg-white text-[#5C4E44] border-[#DCD0BE] hover:border-[#241714]'
                    }`}
                  >
                    {pickLang(lang, lm.shortLabel, lm.shortLabelAm, lm.shortLabelOm)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Cultural Destination Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {culturalCards.map((place) => (
            <button
              key={place.id}
              type="button"
              onClick={() => setSelectedId(place.id)}
              className={`min-h-[48px] text-left p-5 rounded-xl border transition-colors ${
                selectedId === place.id
                  ? 'bg-white border-[#9E3B24] shadow-xs'
                  : 'bg-[#F2EAE0] border-[#DFD2C0] hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#9E3B24] mb-2">
                <span className="tabular-nums">{place.distance}</span>
                <span>{pickLang(lang, place.walkTime, place.walkTimeAm, place.walkTimeOm)}</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#241714] mb-1.5">
                {pickLang(lang, place.name, place.nameAm, place.nameOm)}
              </h3>
              <p className="text-sm text-[#5C4E44] leading-relaxed">
                {pickLang(lang, place.summary, place.summaryAm, place.summaryOm)}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
