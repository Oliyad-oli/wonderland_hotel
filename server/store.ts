import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  ContactInquiry,
  GuestReview,
  HotelContentSettings,
  HotelService,
  PaymentTransaction,
  PublicUser,
  Reservation,
  RoomCategory,
  RoomUnit,
  UserRole,
} from '../src/types/hotel.ts';

export interface StoredUser extends PublicUser {
  passwordHash: string;
}

export interface HotelDatabase {
  staffClaimed: boolean;
  users: StoredUser[];
  roomCategories: RoomCategory[];
  roomUnits: RoomUnit[];
  services: HotelService[];
  reservations: Reservation[];
  transactions: PaymentTransaction[];
  reviews: GuestReview[];
  inquiries: ContactInquiry[];
  settings: HotelContentSettings;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'wonderland-hotel.json');

function buildInitialDatabase(): HotelDatabase {
  const now = new Date();
  const isoDaysAgo = (days: number) =>
    new Date(now.getTime() - days * 86400000).toISOString();
  const dateDaysFromNow = (days: number) =>
    new Date(now.getTime() + days * 86400000).toISOString().slice(0, 10);

  const roomCategories: RoomCategory[] = [
    {
      id: 'cat-single',
      slug: 'standard-single',
      name: 'Standard Single Room',
      nameAm: 'መደበኛ ነጠላ መኝታ ክፍል',
      subtitle: 'Quiet solo retreat with work desk and hot shower',
      subtitleAm: 'ጸጥታ የሰፈነበት የነጠላ እንግዳ ማረፊያ ከስራ ጠረጴዛ ጋር',
      description:
        'Designed for solo travelers, visiting researchers, and business guests seeking calm rest steps from historic Jugol. Includes wooden flooring, private en-suite hot shower, flat-screen TV, minibar, and daily buffet breakfast.',
      descriptionAm:
        'ለብቻ ተጓዦች እና ለስራ እንግዶች የተዘጋጀ ምቹ ክፍል፤ የግል መታጠቢያ እና ሙቅ ውሃ ሻወር፣ ቴሌቪዥን፣ ሚኒባር፣ የስራ ጠረጴዛ እና ነጻ ቁርስ ያካትታል።',
      maxGuests: 1,
      bedConfig: '1 Single Bed',
      bedConfigAm: '1 ነጠላ አልጋ',
      totalUnits: 20,
      nonRefundablePrice: 2500,
      freeCancellationPrice: 2800,
      facilities: [
        'Private bathroom',
        'Hot shower',
        'Flat-screen TV',
        'Minibar',
        'Work desk',
        'Complimentary breakfast',
      ],
      facilitiesAm: [
        'የግል መታጠቢያ ክፍል',
        'ሙቅ ውሃ ሻወር',
        'ጠፍጣፋ ስክሪን ቴሌቪዥን',
        'ሚኒባር',
        'የስራ ጠረጴዛ',
        'ነጻ ቁርስ',
      ],
      imageId: 'single-room-courtyard',
      secondaryImageIds: ['room-vanity-tv', 'bathroom-glass-shower'],
      featured: false,
      active: true,
    },
    {
      id: 'cat-double',
      slug: 'standard-double',
      name: 'Standard Double Room',
      nameAm: 'መደበኛ ባለ ሁለት ሰው መኝታ ክፍል',
      subtitle: 'Carved hardwood double bed with electronic safe',
      subtitleAm: 'ምቹ ባለ ሁለት ሰው የእንጨት አልጋ ከዲጂታል ካዝና ጋር',
      description:
        'Warmly appointed double accommodation featuring a carved dark wood double bed, crisp cotton linens, in-room digital safe, bedside telephone, blackout drapery, and full access to complimentary breakfast and Wi-Fi.',
      descriptionAm:
        'ውብ በሆነ የእንጨት አልጋ፣ ንጹህ አንሶላ፣ ዲጂታል ካዝና፣ ስልክ እና የጸሐይ መከላከያ መጋረጃ የተሟላ ክፍል ከነጻ ቁርስ እና ዋይፋይ ጋር።',
      maxGuests: 3,
      bedConfig: '1 Double Bed',
      bedConfigAm: '1 ባለ ሁለት ሰው አልጋ',
      totalUnits: 25,
      nonRefundablePrice: 3200,
      freeCancellationPrice: 3500,
      facilities: [
        'Private bathroom',
        'Hot shower',
        'In-room digital safe',
        'Flat-screen TV',
        'Minibar',
        'Complimentary breakfast',
      ],
      facilitiesAm: [
        'የግል መታጠቢያ ክፍል',
        'ሙቅ ውሃ ሻወር',
        'ዲጂታል ካዝና',
        'ጠፍጣፋ ስክሪን ቴሌቪዥን',
        'ሚኒባር',
        'ነጻ ቁርስ',
      ],
      imageId: 'double-room-classic',
      secondaryImageIds: ['double-room-portrait', 'double-room-angle', 'bathroom-glass-shower'],
      featured: true,
      active: true,
    },
    {
      id: 'cat-twin',
      slug: 'twin-room',
      name: 'Twin Room',
      nameAm: 'ባለ ሁለት ነጠላ አልጋ (ትዊን) ክፍል',
      subtitle: 'Flexible accommodation for companions and small groups',
      subtitleAm: 'ለጓደኞች እና ለቤተሰብ ተጓዦች ምቹ የሆነ ክፍል',
      description:
        'Configured with two comfortable single beds, warm ochre wall accents, sitting chairs, work desk, flat-screen TV, and private en-suite bathroom. Ideal for colleagues, tour companions, or friends exploring Harar together.',
      descriptionAm:
        'ሁለት ምቹ ነጠላ አልጋዎች፣ የእንጨት ወንበሮች፣ የስራ ጠረጴዛ፣ ቴሌቪዥን እና የግል መታጠቢያ ያለው፤ ሐረርን አብረው ለሚጎበኙ እንግዶች ተስማሚ።',
      maxGuests: 3,
      bedConfig: '2 Single Beds',
      bedConfigAm: '2 ነጠላ አልጋዎች',
      totalUnits: 18,
      nonRefundablePrice: 3200,
      freeCancellationPrice: 3500,
      facilities: [
        'Private bathroom',
        'Hot shower',
        'Flat-screen TV',
        'Seating area',
        'Work desk',
        'Complimentary breakfast',
      ],
      facilitiesAm: [
        'የግል መታጠቢያ ክፍል',
        'ሙቅ ውሃ ሻወር',
        'ጠፍጣፋ ስክሪን ቴሌቪዥን',
        'የመቀመጫ ስፍራ',
        'የስራ ጠረጴዛ',
        'ነጻ ቁርስ',
      ],
      imageId: 'twin-ochre-room',
      secondaryImageIds: ['room-vanity-tv', 'bathroom-glass-shower'],
      featured: false,
      active: true,
    },
    {
      id: 'cat-suite',
      slug: 'harari-suite',
      name: 'Harari Suite',
      nameAm: 'ሐረሪ ስዊት',
      subtitle: 'King bed suite with private lounge and Harari heritage touches',
      subtitleAm: 'ሰፊ የንጉስ አልጋ እና የተለየ የሳሎን ማረፊያ ያለው ልዩ ስዊት',
      description:
        'Our signature suite blends spacious residential comfort with subtle traditional Harari interior touches. Features a king bed, separate partitioned sofa lounge for entertaining or family relaxation, minibar, work desk, and steam shower access.',
      descriptionAm:
        'ባህላዊ የሐረሪ ውበትን ከዘመናዊ ምቾት ጋር ያጣመረ ሰፊ ክፍል። የንጉስ አልጋ፣ የተለየ የእንግዳ መቀበያ ሳሎን፣ ሚኒባር፣ የስራ ጠረጴዛ እና ነጻ ቁርስ ያካትታል።',
      maxGuests: 4,
      bedConfig: '1 King Bed + Sofa Lounge',
      bedConfigAm: '1 ሰፊ ኪንግ አልጋ እና የሳሎን ሶፋ',
      totalUnits: 10,
      nonRefundablePrice: 5000,
      freeCancellationPrice: 5500,
      facilities: [
        'Traditional Harari interior touches',
        'Dedicated sofa lounge',
        'Private bathroom & steam shower',
        'Minibar',
        'Work desk',
        'Complimentary breakfast',
      ],
      facilitiesAm: [
        'ባህላዊ የሐረሪ የውስጥ ማስዋቢያ',
        'የተለየ የሳሎን ማረፊያ',
        'የግል መታጠቢያ እና የእንፋሎት ሻወር',
        'ሚኒባር',
        'የስራ ጠረጴዛ',
        'ነጻ ቁርስ',
      ],
      imageId: 'harari-suite-lounge',
      secondaryImageIds: ['bathroom-steam-cabin', 'room-vanity-tv'],
      featured: true,
      active: true,
    },
  ];

  const roomUnits: RoomUnit[] = [
    { id: 'u-101', roomNumber: '101', floor: 1, categoryId: 'cat-single', status: 'available' },
    { id: 'u-102', roomNumber: '102', floor: 1, categoryId: 'cat-single', status: 'occupied' },
    { id: 'u-103', roomNumber: '103', floor: 1, categoryId: 'cat-single', status: 'available' },
    { id: 'u-104', roomNumber: '104', floor: 1, categoryId: 'cat-double', status: 'available' },
    { id: 'u-105', roomNumber: '105', floor: 1, categoryId: 'cat-double', status: 'occupied' },
    { id: 'u-106', roomNumber: '106', floor: 1, categoryId: 'cat-twin', status: 'cleaning' },
    { id: 'u-201', roomNumber: '201', floor: 2, categoryId: 'cat-double', status: 'available' },
    { id: 'u-202', roomNumber: '202', floor: 2, categoryId: 'cat-double', status: 'occupied' },
    { id: 'u-203', roomNumber: '203', floor: 2, categoryId: 'cat-twin', status: 'available' },
    { id: 'u-204', roomNumber: '204', floor: 2, categoryId: 'cat-twin', status: 'occupied' },
    { id: 'u-301', roomNumber: '301', floor: 3, categoryId: 'cat-suite', status: 'available' },
    { id: 'u-302', roomNumber: '302', floor: 3, categoryId: 'cat-suite', status: 'occupied' },
    { id: 'u-303', roomNumber: '303', floor: 3, categoryId: 'cat-suite', status: 'available' },
    { id: 'u-304', roomNumber: '304', floor: 3, categoryId: 'cat-double', status: 'maintenance' },
  ];

  const services: HotelService[] = [
    {
      id: 'srv-restaurant',
      title: 'Wonderland Restaurant & Bar',
      titleAm: 'ዎንደርላንድ ሬስቶራንት እና ባር',
      category: 'dining',
      description:
        'Full-service dining room offering freshly prepared Ethiopian specialties, spiced Harari dishes, grilled cuts, and international favorites alongside selected beverages.',
      descriptionAm:
        'ባህላዊ የኢትዮጵያና የሐረር ምግቦች እንዲሁም ዓለም አቀፍ ምግቦችና መጠጦች የሚቀርቡበት ምቹ ሬስቶራንት።',
      hours: '06:30 – 22:30 Daily',
      priceNote: 'A la carte & Group Dining',
      imageId: 'dining-harari-chicken-rice',
      active: true,
    },
    {
      id: 'srv-cafe',
      title: 'Ground-Floor Harari Coffee & Cafe',
      titleAm: 'የምድር ወለል ካፌ እና የሐረር ቡና',
      category: 'dining',
      description:
        'Celebrating Harar’s renowned coffee heritage with freshly roasted highland espresso, traditional Ethiopian buna service, teas, and fresh pastries.',
      descriptionAm:
        'የሐረርን ታዋቂ የቡና ባህል የሚያንጸባርቅ ጣፋጭ ቡና፣ ማኪያቶ፣ ሻይ እና ትኩስ መክሰስ የሚቀርብበት ካፌ።',
      hours: '06:00 – 21:00 Daily',
      priceNote: 'Walk-ins & Hotel Guests',
      imageId: 'lobby-reception',
      active: true,
    },
    {
      id: 'srv-breakfast',
      title: 'Complimentary Daily Buffet Breakfast',
      titleAm: 'ዕለታዊ ነጻ የቁርስ ቡፌ',
      category: 'dining',
      description:
        'Included with every overnight stay. Enjoy seasonal highland fruits, freshly baked breads, eggs to order, local dishes, and brewed Harar coffee.',
      descriptionAm:
        'ለሁሉም የሆቴሉ እንግዶች በነጻ የሚቀርብ ጣፋጭ የቁርስ ቡፌ፤ ትኩስ ፍራፍሬዎች፣ ዳቦ፣ ባህላዊ ቁርስ እና የሐረር ቡናን ያካትታል።',
      hours: '06:30 – 10:00 Daily',
      priceNote: 'Included with Stay',
      imageId: 'restaurant-banquet-hall',
      active: true,
    },
    {
      id: 'srv-wellness',
      title: 'Steam Room, Sauna & Hydro-Shower',
      titleAm: 'የእንፋሎት መታጠቢያ እና ሳውና',
      category: 'wellness',
      description:
        'Unwind after walking the alleys of Jugol in our wellness steam and sauna facilities, complemented by private hydro-shower suites.',
      descriptionAm:
        'የጁጎልን ታሪካዊ መንገዶች ከጎበኙ በኋላ ሰውነትዎን የሚያዝናኑበት የእንፋሎት እና የሳውና አገልግሎት።',
      hours: '08:00 – 21:00 Daily',
      priceNote: 'Guest Access & Spa Packages',
      imageId: 'bathroom-steam-cabin',
      active: true,
    },
    {
      id: 'srv-transfer',
      title: 'Dire Dawa Airport & Station Transfers',
      titleAm: 'የድሬዳዋ አየር ማረፊያ ትራንስፖርት አገልግሎት',
      category: 'transfer',
      description:
        'Pre-arranged private vehicle transfers between Dire Dawa Airport (approx. 55 km) and Wonderland Hotel, coordinated 24 hours by our front desk.',
      descriptionAm:
        'ከድሬዳዋ አየር ማረፊያ (55 ኪ.ሜ ገደማ) በቀጥታ ወደ ሆቴሉ የሚያደርስ አስተማማኝ የመጓጓዣ አገልግሎት።',
      hours: '24 Hours (By Advance Request)',
      priceNote: 'Arranged via Reception',
      imageId: 'jugol-gate-sunset',
      active: true,
    },
  ];

  const reservations: Reservation[] = [
    {
      id: 'res-1001',
      referenceCode: 'WL-261041',
      fullName: 'Abebe Bikila Tadesse',
      phone: '+251 91 124 8830',
      email: 'abebe.tadesse@example.et',
      checkIn: dateDaysFromNow(-1),
      checkOut: dateDaysFromNow(2),
      nights: 3,
      roomCategoryId: 'cat-suite',
      roomCategoryName: 'Harari Suite',
      assignedRoomNumber: '302',
      ratePlan: 'freeCancellation',
      nightlyRate: 5500,
      guests: 2,
      estimatedTotal: 16500,
      amountPaid: 16500,
      paymentStatus: 'paid',
      status: 'checked_in',
      specialRequests: 'Late evening check-in and Dire Dawa pickup arranged.',
      createdAt: isoDaysAgo(4),
      updatedAt: isoDaysAgo(1),
    },
    {
      id: 'res-1002',
      referenceCode: 'WL-261042',
      fullName: 'Sara Mekonnen',
      phone: '+251 92 311 4509',
      email: 'sara.mekonnen@example.et',
      checkIn: dateDaysFromNow(0),
      checkOut: dateDaysFromNow(2),
      nights: 2,
      roomCategoryId: 'cat-double',
      roomCategoryName: 'Standard Double Room',
      assignedRoomNumber: '202',
      ratePlan: 'nonRefundable',
      nightlyRate: 3200,
      guests: 2,
      estimatedTotal: 6400,
      amountPaid: 3200,
      paymentStatus: 'partial',
      status: 'confirmed',
      specialRequests: 'Quiet upper floor room overlooking Charleville Avenue.',
      createdAt: isoDaysAgo(3),
      updatedAt: isoDaysAgo(1),
    },
    {
      id: 'res-1003',
      referenceCode: 'WL-261043',
      fullName: 'Clara Lindqvist',
      phone: '+46 70 412 9921',
      email: 'clara.lindqvist@example.se',
      checkIn: dateDaysFromNow(3),
      checkOut: dateDaysFromNow(6),
      nights: 3,
      roomCategoryId: 'cat-twin',
      roomCategoryName: 'Twin Room',
      ratePlan: 'freeCancellation',
      nightlyRate: 3500,
      guests: 2,
      estimatedTotal: 10500,
      amountPaid: 0,
      paymentStatus: 'unpaid',
      status: 'inquiry',
      specialRequests: 'Interested in guided Jugol walking tour and hyena feeding info.',
      createdAt: isoDaysAgo(1),
      updatedAt: isoDaysAgo(1),
    },
    {
      id: 'res-1004',
      referenceCode: 'WL-261044',
      fullName: 'Dawit Bekele',
      phone: '+251 91 550 2190',
      email: 'dawit.bekele@example.et',
      checkIn: dateDaysFromNow(-4),
      checkOut: dateDaysFromNow(-2),
      nights: 2,
      roomCategoryId: 'cat-single',
      roomCategoryName: 'Standard Single Room',
      assignedRoomNumber: '102',
      ratePlan: 'nonRefundable',
      nightlyRate: 2500,
      guests: 1,
      estimatedTotal: 5000,
      amountPaid: 5000,
      paymentStatus: 'paid',
      status: 'checked_out',
      specialRequests: 'Early breakfast before 07:00 conference session.',
      createdAt: isoDaysAgo(7),
      updatedAt: isoDaysAgo(2),
    },
  ];

  const transactions: PaymentTransaction[] = [
    {
      id: 'txn-5001',
      receiptNumber: 'RCP-2026-0141',
      invoiceNumber: 'INV-2026-0141',
      reservationId: 'res-1001',
      referenceCode: 'WL-261041',
      guestName: 'Abebe Bikila Tadesse',
      amount: 16500,
      method: 'bank_transfer',
      notes: 'Full 3-night Harari Suite settlement at check-in',
      cashierId: 'system-seed',
      cashierName: 'Front Desk Cashier',
      status: 'completed',
      createdAt: isoDaysAgo(1),
    },
    {
      id: 'txn-5002',
      receiptNumber: 'RCP-2026-0142',
      invoiceNumber: 'INV-2026-0142',
      reservationId: 'res-1002',
      referenceCode: 'WL-261042',
      guestName: 'Sara Mekonnen',
      amount: 3200,
      method: 'telebirr',
      notes: '50% arrival deposit via Telebirr',
      cashierId: 'system-seed',
      cashierName: 'Front Desk Cashier',
      status: 'completed',
      createdAt: isoDaysAgo(1),
    },
    {
      id: 'txn-5003',
      receiptNumber: 'RCP-2026-0139',
      invoiceNumber: 'INV-2026-0139',
      reservationId: 'res-1004',
      referenceCode: 'WL-261044',
      guestName: 'Dawit Bekele',
      amount: 5000,
      method: 'cash',
      notes: 'Check-out settlement in ETB',
      cashierId: 'system-seed',
      cashierName: 'Front Desk Cashier',
      status: 'completed',
      createdAt: isoDaysAgo(2),
    },
  ];

  const reviews: GuestReview[] = [
    {
      id: 'rev-1',
      guestName: 'Elena Vance',
      rating: 5,
      roomCategoryName: 'Harari Suite',
      comment:
        'Stepping outside Wonderland Hotel puts you literally a minute from Harar Gate. The reception staff arranged our Dire Dawa pickup seamlessly and the Harari Suite lounge was spotless.',
      status: 'published',
      createdAt: isoDaysAgo(5),
    },
    {
      id: 'rev-2',
      guestName: 'Yonas Alemayehu',
      rating: 5,
      roomCategoryName: 'Standard Double Room',
      comment:
        'Quiet rooms, dependable hot shower, and truly welcoming staff at the front desk 24 hours a day. The ground-floor coffee after morning meetings is excellent.',
      status: 'published',
      createdAt: isoDaysAgo(9),
    },
    {
      id: 'rev-3',
      guestName: 'Amina Abdullahi',
      rating: 4,
      roomCategoryName: 'Twin Room',
      comment:
        'Great base for visiting the Sherif Harar City Museum and Jugol markets. Buffet breakfast had fresh fruit and warm bread every morning.',
      status: 'published',
      createdAt: isoDaysAgo(14),
    },
  ];

  const settings: HotelContentSettings = {
    hotelName: 'Wonderland Hotel',
    taglineEn: 'Harar, Ethiopia · Opposite the Regional President’s Office',
    taglineAm: 'ሐረር፣ ኢትዮጵያ · ከክልሉ ፕሬዚዳንት ጽ/ቤት ፊት ለፊት',
    heroHeadlineEn: 'Discover Comfort and Hospitality in the Heart of Historic Harar.',
    heroHeadlineAm: 'በታሪካዊቷ ሐረር እምብርት ምቾትን እና የኢትዮጵያን እንግዳ ተቀባይነት ያግኙ።',
    heroSubtextEn:
      'Experience the warmth of Ethiopian hospitality at Wonderland Hotel, perfectly located beside the historic Jugol Old City.',
    heroSubtextAm:
      'ከታሪካዊው የጁጎል ግንብ በ50 ሜትር ርቀት ላይ በሚገኘው ዎንደርላንድ ሆቴል የኢትዮጵያን እንግዳ ተቀባይነት ይለማመዱ።',
    welcomeTextEn:
      'Established in 2014 on Amir Mahfuz Street (Charleville Avenue), Wonderland Hotel pairs approximately 73 tranquil en-suite rooms with attentive 24-hour Ethiopian hospitality just 50 meters outside the historic Harar Gate.',
    welcomeTextAm:
      'በ2014 የተመሰረተው ዎንደርላንድ ሆቴል በአሚር ማህፉዝ ጎዳና ከታሪካዊው የሐረር በር 50 ሜትር ርቀት ላይ ይገኛል። በ73 ምቹ መኝታ ክፍሎች እና በ24 ሰዓት አገልግሎት እንግዶችን ይቀበላል።',
    phone: '+251 98 566 4545',
    whatsappInternational: '251985664545',
    addressEn:
      "Amir Mahfuz Street / Charleville Avenue, opposite the Harari Regional President's Office, approx. 50m outside Harar Gate (Jugol), Harar, Ethiopia",
    addressAm:
      'አሚር ማህፉዝ ጎዳና / ቻርልቪል አቬኑ፣ ከሐረሪ ክልል ፕሬዚዳንት ጽ/ቤት ፊት ለፊት፣ ከሐረር በር (ጁጎል) 50 ሜትር ርቀት ላይ፣ ሐረር፣ ኢትዮጵያ',
    checkInTime: '13:00',
    checkOutTime: '11:00',
    quietHours: '22:00–07:00',
    totalRoomsCount: 73,
    establishedYear: 2014,
    direDawaTransferNoteEn:
      'Private airport transfers from Dire Dawa Airport (approx. 55 km away) can be arranged 24 hours via reception.',
    direDawaTransferNoteAm:
      'ከድሬዳዋ አየር ማረፊያ (55 ኪ.ሜ ገደማ) የግል የትራንስፖርት አገልግሎት በ24 ሰዓት የእንግዳ መቀበያችን በኩል ማዘጋጀት ይቻላል።',
    currency: 'ETB',
  };

  return {
    staffClaimed: false,
    users: [],
    roomCategories,
    roomUnits,
    services,
    reservations,
    transactions,
    reviews,
    inquiries: [],
    settings,
  };
}

let cachedDb: HotelDatabase | null = null;

function ensureLoaded(): HotelDatabase {
  if (cachedDb) return cachedDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      cachedDb = JSON.parse(raw) as HotelDatabase;
      return cachedDb;
    } catch {
      cachedDb = buildInitialDatabase();
      persistDb(cachedDb);
      return cachedDb;
    }
  }
  cachedDb = buildInitialDatabase();
  persistDb(cachedDb);
  return cachedDb;
}

export function persistDb(db: HotelDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = path.join(DATA_DIR, `.wonderland-tmp-${process.pid}.json`);
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
  cachedDb = db;
}

export function getDb(): HotelDatabase {
  return ensureLoaded();
}

export function sanitizeUser(user: StoredUser): PublicUser {
  const { passwordHash: _ignored, ...rest } = user;
  return rest;
}

export function generateId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
}

export function generateBookingReference(): string {
  const num = crypto.randomInt(100000, 999999);
  return `WL-${num}`;
}

export function getEnvConfiguredRoles(): UserRole[] {
  const roles: UserRole[] = [];
  if (process.env.ADMIN_PASSCODE?.trim()) roles.push('admin');
  if (process.env.MANAGER_PASSCODE?.trim()) roles.push('manager');
  if (process.env.CASHIER_PASSCODE?.trim()) roles.push('cashier');
  return roles;
}
