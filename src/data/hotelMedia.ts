import type { Language } from '../types/hotel.ts';

export type MediaSection =
  | 'hero'
  | 'exterior'
  | 'reception'
  | 'single'
  | 'double'
  | 'twin'
  | 'suite'
  | 'dining'
  | 'facilities'
  | 'harar';

export type GalleryCategory = 'All' | 'Rooms' | 'Exterior & Lobby' | 'Dining & Wellness';

export interface HotelPhoto {
  id: string;
  filename: string;
  src: string;
  title: string;
  titleAm: string;
  titleOm: string;
  caption: string;
  captionAm: string;
  captionOm: string;
  section: MediaSection;
  galleryCategory: Exclude<GalleryCategory, 'All'>;
  aspect: 'landscape' | 'portrait' | 'wide';
}

/**
 * Centralized manifest of all 17 authentic Wonderland Hotel & Harar photographs
 * stored strictly in /public/images/wonderland/ (unnamed.webp through unnamed (16).webp).
 * Zero AI-generated or stock images are used anywhere in the application.
 */
export const HOTEL_PHOTOS: HotelPhoto[] = [
  {
    id: 'jugol-gate-sunset',
    filename: 'unnamed.webp',
    // TODO: Verify angle — Hero Banner sunset view along Charleville Ave toward Harar Gate (Jugol)
    src: '/images/wonderland/unnamed.webp',
    title: 'Historic Harar Gate (Jugol) at Sunset',
    titleAm: 'ታሪካዊው የሐረር በር (ጁጎል) በጸሐይ መግቢያ',
    titleOm: 'Karra Jugol Seena-Qabeessa Yeroo Aduu Lixuu',
    caption: 'View down Charleville Avenue toward the UNESCO-listed Jugol Old City Gate, 50 meters from our doors.',
    captionAm: 'ከሆቴሉ በ50 ሜትር ርቀት ላይ የሚገኘው የጁጎል ታሪካዊ በር እይታ።',
    captionOm: 'Karaa Charleville irraa gara Karra Jugol kan UNESCO’n galmaa’ee meetira 50 fagaatu.',
    section: 'hero',
    galleryCategory: 'Exterior & Lobby',
    aspect: 'portrait',
  },
  {
    id: 'exterior-golden-hour',
    filename: 'unnamed (1).webp',
    // TODO: Verify angle — Exterior & Lobby golden hour wide facade of Wonderland Hotel
    src: '/images/wonderland/unnamed (1).webp',
    title: 'Wonderland Hotel at Golden Hour',
    titleAm: 'ዎንደርላንድ ሆቴል በምሽት ጸሐይ ብርሃን',
    titleOm: 'Hoteela Waandarlaand Yeroo Aduun Lixxu',
    caption: 'Warm highland sunset illuminating the terracotta and sandstone architecture of Wonderland Hotel.',
    captionAm: 'የሐረር የምሽት ጸሐይ የሆቴሉን ህንጻ ሲያበራ።',
    captionOm: 'Ifni aduu galgalaa gamoo Hoteela Waandarlaand Hararitti miidhagsu.',
    section: 'exterior',
    galleryCategory: 'Exterior & Lobby',
    aspect: 'wide',
  },
  {
    id: 'double-room-classic',
    filename: 'unnamed (2).webp',
    // TODO: Verify angle — Standard Double Room primary view with carved dark wood bed and safe
    src: '/images/wonderland/unnamed (2).webp',
    title: 'Standard Double Room',
    titleAm: 'መደበኛ ባለ ሁለት ሰው መኝታ ክፍል',
    titleOm: 'Kutaa Dachaa Idilee',
    caption: 'Carved dark timber double bed, fresh white linens, bedside telephone, and electronic room safe.',
    captionAm: 'ምቹ ባለ ሁለት ሰው አልጋ፣ ንጹህ አንሶላ፣ ስልክ እና የግል ካዝና ያለው ክፍል።',
    captionOm: 'Siree mukaa dachaa mijataa, uffata qulqulluu, bilbilaa fi saanduqa iccitii qabu.',
    section: 'double',
    galleryCategory: 'Rooms',
    aspect: 'landscape',
  },
  {
    id: 'double-room-portrait',
    filename: 'unnamed (3).webp',
    // TODO: Verify angle — Standard Double Room bedside safe & blackout drapes detail
    src: '/images/wonderland/unnamed (3).webp',
    title: 'Double Room Bedside & Safe Detail',
    titleAm: 'የመኝታ ክፍል የጎን ጠረጴዛ እና ካዝና',
    titleOm: 'Kutaa Dachaa – Saanduqa Iccitii fi Golgaa',
    caption: 'Thoughtful room amenities including digital safe deposit box and full blackout drapes.',
    captionAm: 'ዲጂታል ካዝና እና የጸሐይ መከላከያ መጋረጃ የተሟላለት መኝታ ክፍል።',
    captionOm: 'Saanduqa iccitii dijitaalaa fi golgaa ifa dhorku qabu kan boqonnaa nageenyaa kennu.',
    section: 'double',
    galleryCategory: 'Rooms',
    aspect: 'portrait',
  },
  {
    id: 'restaurant-banquet-hall',
    filename: 'unnamed (4).webp',
    // TODO: Verify angle — Restaurant & Cafe main dining hall & daily buffet breakfast room
    src: '/images/wonderland/unnamed (4).webp',
    title: 'Wonderland Restaurant & Buffet Hall',
    titleAm: 'የዎንደርላንድ ሬስቶራንት እና የቡፌ አዳራሽ',
    titleOm: 'Reestooraantii fi Galma Ciree Bufeetii Waandarlaand',
    caption: 'Spacious main dining room hosting daily complimentary buffet breakfast, lunch, dinner, and events.',
    captionAm: 'ዕለታዊ ነጻ ቁርስ፣ ምሳ እና እራት የሚቀርብበት ሰፊ ሬስቶራንት።',
    captionOm: 'Galma nyaataa bal’aa guyyaa hundaa ciree bilisaa, laaqanaafi irbaata itti dhiyaatu.',
    section: 'dining',
    galleryCategory: 'Dining & Wellness',
    aspect: 'landscape',
  },
  {
    id: 'exterior-facade-day',
    filename: 'unnamed (5).webp',
    // TODO: Verify angle — Exterior & Lobby daytime frontage with rose monument on Charleville Ave
    src: '/images/wonderland/unnamed (5).webp',
    title: 'Wonderland Hotel Facade',
    titleAm: 'የዎንደርላንድ ሆቴል ፊት ለፊት ገጽታ',
    titleOm: 'Fuuldura Hoteela Waandarlaand Guyyaa',
    caption: 'Main street frontage on Amir Mahfuz Street / Charleville Avenue with the rose monument.',
    captionAm: 'በአሚር ማህፉዝ ጎዳና / ቻርልቪል አቬኑ ላይ የሚገኘው የሆቴሉ ዋና ገጽታና የጽጌረዳ ሐውልት።',
    captionOm: 'Daandii Amiir Mahfuuz / Charleville Ave irra siidaa abaaboo biratti kan argamu.',
    section: 'exterior',
    galleryCategory: 'Exterior & Lobby',
    aspect: 'wide',
  },
  {
    id: 'twin-ochre-room',
    filename: 'unnamed (6).webp',
    // TODO: Verify angle — Twin Room warm ochre wall and carved wooden seating corner
    src: '/images/wonderland/unnamed (6).webp',
    title: 'Twin Room & Ochre Sitting Corner',
    titleAm: 'ሞቅ ያለ ቀለም ያለው የትዊን ክፍል እና ማረፊያ',
    titleOm: 'Kutaa Siree Lamaa (Twin) fi Teessoo Mijataa',
    caption: 'Harar-inspired ochre accent wall with carved wooden seating chairs and twin comfort.',
    captionAm: 'በሐረር ቀለማት ያጌጠ ግድግዳ እና ምቹ የእንጨት ወንበሮች።',
    captionOm: 'Girgiddaa halluu Harariin miidhagee fi teessoo mukaa boqonnaaf mijatu.',
    section: 'twin',
    galleryCategory: 'Rooms',
    aspect: 'landscape',
  },
  {
    id: 'bathroom-glass-shower',
    filename: 'unnamed (7).webp',
    // TODO: Verify angle — En-suite bathroom tiled hot water glass shower enclosure
    src: '/images/wonderland/unnamed (7).webp',
    title: 'En-Suite Hot Shower & Bathroom',
    titleAm: 'የግል መታጠቢያ ክፍል እና ሙቅ ውሃ ሻወር',
    titleOm: 'Mana Dhiqannaa Dhuunfaa Bishaan Ho’aa Qabu',
    caption: 'Clean tiled private en-suite bathroom equipped with instant hot water heater and glass enclosure.',
    captionAm: 'ፈጣን የሙቅ ውሃ ማሞቂያ እና የመስታወት ሻወር ያለው ንጹህ መታጠቢያ ክፍል።',
    captionOm: 'Mana dhiqannaa qulqulluu hoo’isaa bishaanii fi shaawoorii fuulleedhaan cufame qabu.',
    section: 'facilities',
    galleryCategory: 'Dining & Wellness',
    aspect: 'portrait',
  },
  {
    id: 'double-room-angle',
    filename: 'unnamed (8).webp',
    // TODO: Verify angle — Standard Double Room angled view showing hardwood floor and rug
    src: '/images/wonderland/unnamed (8).webp',
    title: 'Warm Classic Double Accommodation',
    titleAm: 'ሞቅ ያለ መደበኛ ድርብ መኝታ ክፍል',
    titleOm: 'Kutaa Dachaa Aadaa Mijataa',
    caption: 'Cozy wooden flooring and patterned rug designed for restful nights in Harar.',
    captionAm: 'ለምቹ እረፍት የተዘጋጀ የእንጨት ወለል እና ውብ ምንጣፍ ያለው ክፍል።',
    captionOm: 'Lafa mukaa fi afata miidhagaa halkan tasgabbii Harar keessatti dabarsuuf qophaa’e.',
    section: 'double',
    galleryCategory: 'Rooms',
    aspect: 'landscape',
  },
  {
    id: 'bathroom-steam-cabin',
    filename: 'unnamed (9).webp',
    // TODO: Verify angle — Steam & Sauna enclosed glass steam and hydro-shower cabin
    src: '/images/wonderland/unnamed (9).webp',
    title: 'Enclosed Steam & Hydro-Shower Cabin',
    titleAm: 'የእንፋሎት እና የሃይድሮ-ሻወር ክፍል',
    titleOm: 'Kutaa Istiimii (Steam) fi Shaawoorii Ammayyaa',
    caption: 'Private glass-enclosed steam and hydro-massage shower cabin for deep relaxation after exploring Harar.',
    captionAm: 'ከጉብኝት በኋላ ለመዝናናት የሚያገለግል ዘመናዊ የእንፋሎት ሻወር።',
    captionOm: 'Daawwannaa Harar booda qaama boqochiisuuf kan tajaajilu mana istiimii ammayyaa.',
    section: 'facilities',
    galleryCategory: 'Dining & Wellness',
    aspect: 'portrait',
  },
  {
    id: 'corridor-rooms',
    filename: 'unnamed (10).webp',
    // TODO: Verify angle — Exterior & Lobby bright marble guest room corridor
    src: '/images/wonderland/unnamed (10).webp',
    title: 'Quiet Guest Room Corridor',
    titleAm: 'ጸጥታ የሰፈነበት የመኝታ ክፍሎች መተላለፊያ',
    titleOm: 'Kooriidoorii Kutaalee Keessummootaa Tasgabbaa’aa',
    caption: 'Bright marble-tiled corridor connecting our 73 en-suite guest rooms and suites.',
    captionAm: 'የ73ቱን የእንግዳ መኝታ ክፍሎች የሚያገናኝ ብሩህ መተላለፊያ።',
    captionOm: 'Kooriidoorii qulqulluu kutaalee keessummootaa 73 fi iswiitota walitti hidhu.',
    section: 'reception',
    galleryCategory: 'Exterior & Lobby',
    aspect: 'portrait',
  },
  {
    id: 'lobby-reception',
    filename: 'unnamed (11).webp',
    // TODO: Verify angle — Exterior & Lobby 24-hour front reception desk and seating
    src: '/images/wonderland/unnamed (11).webp',
    title: '24-Hour Reception & Grand Lobby',
    titleAm: 'የ24 ሰዓት እንግዳ መቀበያ እና ዋና ሎቢ',
    titleOm: 'Simannaa Keessummootaa Sa’aatii 24 fi Loobii',
    caption: 'Warm Ethiopian welcome at our reception desk, granite staircase, and leather lounge seating.',
    captionAm: 'የ24 ሰዓት የእንግዳ መቀበያ፣ የግራናይት ደረጃ እና ምቹ የእንግዳ መቆያ ሳሎን።',
    captionOm: 'Simannaa ho’aa Itoophiyaa sa’aatii 24 guutuu hojjetu, sadarkaa giraanaayitii fi teessoo mijataa.',
    section: 'reception',
    galleryCategory: 'Exterior & Lobby',
    aspect: 'landscape',
  },
  {
    id: 'upper-landing-staircase',
    filename: 'unnamed (12).webp',
    // TODO: Verify angle — Exterior & Lobby granite staircase landing to room floors
    src: '/images/wonderland/unnamed (12).webp',
    title: 'Granite Staircase & Floor Landing',
    titleAm: 'የፎቅ መተላለፊያ እና የግራናይት ደረጃ',
    titleOm: 'Sadarkaa Giraanaayitii fi Darbii Kutaalee',
    caption: 'Polished granite flooring and warm ochre walls leading to our guest room floors.',
    captionAm: 'ወደ መኝታ ክፍሎች የሚወስደው ንጹህ የግራናይት ደረጃ እና መተላለፊያ።',
    captionOm: 'Lafa giraanaayitii qulqulluu fi girgiddaa halluu booraa gara kutaalee olbaasu.',
    section: 'reception',
    galleryCategory: 'Exterior & Lobby',
    aspect: 'landscape',
  },
  {
    id: 'single-room-courtyard',
    filename: 'unnamed (13).webp',
    // TODO: Verify angle — Standard Single Room calm wood floor, TV and desk
    src: '/images/wonderland/unnamed (13).webp',
    title: 'Standard Single Room',
    titleAm: 'መደበኛ ነጠላ መኝታ ክፍል',
    titleOm: 'Kutaa Qeenxee Idilee',
    caption: 'Calm guest room with wooden floor, flat-screen TV, work desk, and sunlit seating corner.',
    captionAm: 'ቴሌቪዥን፣ የስራ ጠረጴዛ እና የመቀመጫ ወንበሮች ያሉት ሰላማዊ ነጠላ ክፍል።',
    captionOm: 'Kutaa qeenxee nagaa qabu kan TV diriiraa, minjaala hojii fi teessoo ifa aduu qabu.',
    section: 'single',
    galleryCategory: 'Rooms',
    aspect: 'landscape',
  },
  {
    id: 'room-vanity-tv',
    filename: 'unnamed (14).webp',
    // TODO: Verify angle — Twin Room / Guest room desk, vanity mirror & TV wall
    src: '/images/wonderland/unnamed (14).webp',
    title: 'Guest Room Desk, Vanity & Television',
    titleAm: 'የክፍል ውስጥ መስታወት፣ ጠረጴዛ እና ቴሌቪዥን',
    titleOm: 'Minjaala Hojii, Daawwitii fi TV Kutaa Keessaa',
    caption: 'Dedicated dressing vanity mirror, work surface, and wall-mounted flat-screen TV.',
    captionAm: 'የመዋቢያ መስታወት፣ የስራ ጠረጴዛ እና ጠፍጣፋ ስክሪን ቴሌቪዥን።',
    captionOm: 'Daawwitii uffannaa, minjaala hojii fi TV girgiddaa irratti hidhame kan qabu.',
    section: 'twin',
    galleryCategory: 'Rooms',
    aspect: 'landscape',
  },
  {
    id: 'harari-suite-lounge',
    filename: 'unnamed (15).webp',
    // TODO: Verify angle — Harari Suite king bed & partitioned sofa living lounge
    src: '/images/wonderland/unnamed (15).webp',
    title: 'Harari Family Suite & Living Lounge',
    titleAm: 'ሐረሪ ፋሚሊ ስዊት እና የሳሎን ማረፊያ',
    titleOm: 'Iswiitii Hararii fi Saalona Maatii',
    caption: 'Expansive suite featuring a king hardwood bed, private partition wall, and dedicated sofa lounge.',
    captionAm: 'ሰፊ አልጋ እና የተለየ የእንግዳ መቀበያ ሶፋ ያለው የሐረሪ ስዊት ክፍል።',
    captionOm: 'Kutaa bal’aa siree guddicha King, dallaa adda baasu fi saalona soofaa addaa qabu.',
    section: 'suite',
    galleryCategory: 'Rooms',
    aspect: 'landscape',
  },
  {
    id: 'dining-harari-chicken-rice',
    filename: 'unnamed (16).webp',
    // TODO: Verify angle — Restaurant & Cafe signature spiced chicken and pilaf rice dish
    src: '/images/wonderland/unnamed (16).webp',
    title: 'Signature Spiced Chicken & Pilaf Rice',
    titleAm: 'በቅመማ ቅመም የተጠበሰ ዶሮ ከአትክልት ሩዝ ጋር',
    titleOm: 'Lukkuu Qimamii Harariifi Ruuza Mi’aawaa',
    caption: 'Freshly prepared local and continental cuisine served hot from the Wonderland Hotel kitchen.',
    captionAm: 'ከዎንደርላንድ ሆቴል ወጥ ቤት በትኩሱ የሚቀርብ ጣፋጭ ምግብ።',
    captionOm: 'Nyaata aadaa naannoo fi idil-addunyaa ho’aa mana nyaataa Hoteela Waandarlaand irraa dhiyaatu.',
    section: 'dining',
    galleryCategory: 'Dining & Wellness',
    aspect: 'landscape',
  },
];

export const HOTEL_MEDIA_GROUPS = {
  heroBanner: HOTEL_PHOTOS.filter((p) => p.section === 'hero'),
  exteriorAndLobby: HOTEL_PHOTOS.filter(
    (p) => p.section === 'exterior' || p.section === 'reception' || p.section === 'hero'
  ),
  standardSingle: HOTEL_PHOTOS.filter((p) => p.section === 'single'),
  standardDouble: HOTEL_PHOTOS.filter((p) => p.section === 'double'),
  twinRoom: HOTEL_PHOTOS.filter((p) => p.section === 'twin'),
  harariSuite: HOTEL_PHOTOS.filter((p) => p.section === 'suite'),
  restaurantAndCafe: HOTEL_PHOTOS.filter((p) => p.section === 'dining'),
  steamAndSauna: HOTEL_PHOTOS.filter((p) => p.section === 'facilities'),
  photoGallery: HOTEL_PHOTOS,
};

export const PHOTO_BY_ID: Record<string, HotelPhoto> = Object.fromEntries(
  HOTEL_PHOTOS.map((photo) => [photo.id, photo])
);

export function getPhotoById(id: string): HotelPhoto {
  return PHOTO_BY_ID[id] ?? HOTEL_PHOTOS[0];
}

export function getPhotoTitle(photo: HotelPhoto, lang: Language): string {
  if (lang === 'am') return photo.titleAm;
  if (lang === 'om') return photo.titleOm;
  return photo.title;
}

export function getPhotoCaption(photo: HotelPhoto, lang: Language): string {
  if (lang === 'am') return photo.captionAm;
  if (lang === 'om') return photo.captionOm;
  return photo.caption;
}
