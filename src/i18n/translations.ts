import type {
  HotelContentSettings,
  HotelService,
  Language,
  RoomCategory,
} from '../types/hotel.ts';

export interface TranslationDictionary {
  brandName: string;
  nav: {
    home: string;
    rooms: string;
    dining: string;
    explore: string;
    gallery: string;
    about: string;
    contact: string;
    portal: string;
    bookStay: string;
  };
  mobileBar: {
    callFrontDesk: string;
    bookStay: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subtext: string;
    exploreRooms: string;
    bookYourStay: string;
    checkIn: string;
    checkOut: string;
    guests: string;
    roomType: string;
    anyRoom: string;
    searchAvailability: string;
    guestSingular: string;
    guestPlural: string;
  };
  welcome: {
    kicker: string;
    title: string;
    body: string;
    establishedBadge: string;
    capacityBadge: string;
    locationBadge: string;
    discoverMore: string;
    checkInLabel: string;
    checkOutLabel: string;
    quietHoursLabel: string;
    availabilityLabel: string;
    alwaysOpen: string;
  };
  highlights: {
    kicker: string;
    title: string;
    subtitle: string;
    items: Array<{ title: string; detail: string }>;
  };
  rooms: {
    kicker: string;
    title: string;
    subtitle: string;
    rateNotice: string;
    filterAll: string;
    filterSolo: string;
    filterDoubleTwin: string;
    filterSuite: string;
    breakfastIncluded: string;
    nonRefundable: string;
    freeCancellation: string;
    perNight: string;
    upToGuests: string;
    availableNow: string;
    reserveRoom: string;
    facilitiesTitle: string;
  };
  dining: {
    kicker: string;
    title: string;
    subtitle: string;
  };
  explore: {
    kicker: string;
    title: string;
    subtitle: string;
    plusCodeLabel: string;
    mapTitle: string;
    mapHint: string;
    airportBannerTitle: string;
    airportBannerBody: string;
    directionsLabel: string;
    openInMaps: string;
  };
  gallery: {
    kicker: string;
    title: string;
    subtitle: string;
    categories: {
      all: string;
      rooms: string;
      exteriorLobby: string;
      diningWellness: string;
    };
    swipeHint: string;
    closeLightbox: string;
    prevPhoto: string;
    nextPhoto: string;
  };
  booking: {
    kicker: string;
    title: string;
    subtitle: string;
    modalTitle: string;
    modalSubtitle: string;
    inquiryNotice: string;
    fullName: string;
    phone: string;
    email: string;
    emailOptionalHint: string;
    checkIn: string;
    checkOut: string;
    roomType: string;
    ratePlan: string;
    guests: string;
    specialRequests: string;
    specialRequestsPlaceholder: string;
    submitInquiry: string;
    submitting: string;
    summaryTitle: string;
    nightsLabel: string;
    nightSingular: string;
    nightsPlural: string;
    nightlyRateLabel: string;
    estimatedTotal: string;
    policiesTitle: string;
    policyCheckInOut: string;
    policyQuietHours: string;
    policyRates: string;
    directContactTitle: string;
    callReception: string;
    whatsappConcierge: string;
    confirmedTitle: string;
    confirmedSubtitle: string;
    referenceLabel: string;
    newInquiry: string;
    closeModal: string;
    lookupTitle: string;
    lookupRefPlaceholder: string;
    lookupContactPlaceholder: string;
    lookupButton: string;
  };
  about: {
    kicker: string;
    title: string;
    storyLead: string;
    storyBody1: string;
    storyBody2: string;
    pillars: Array<{ title: string; body: string }>;
    reviewsTitle: string;
    reviewsSubtitle: string;
  };
  contact: {
    kicker: string;
    title: string;
    subtitle: string;
    addressLabel: string;
    addressValue: string;
    phoneLabel: string;
    hoursLabel: string;
    socialLabel: string;
    facebookCta: string;
    formTitle: string;
    subjectLabel: string;
    messageLabel: string;
    sendMessage: string;
    sentSuccess: string;
  };
  footer: {
    tagline: string;
    quickLinks: string;
    guestInfo: string;
    managementAccess: string;
    guestPortalLink: string;
    rights: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    brandName: 'Wonderland Hotel',
    nav: {
      home: 'Home',
      rooms: 'Rooms',
      dining: 'Dining & Wellness',
      explore: 'Explore Harar',
      gallery: 'Gallery',
      about: 'About',
      contact: 'Contact',
      portal: 'Guest Portal',
      bookStay: 'Book Now',
    },
    mobileBar: {
      callFrontDesk: 'Call Front Desk',
      bookStay: 'Book Stay',
    },
    hero: {
      kicker: 'Harar, Ethiopia · 846J+PGX · 50m from Historic Jugol Gate',
      headline: 'Discover Comfort & Hospitality Steps from Historic Jugol.',
      subtext:
        'Welcoming travelers on Amir Mahfuz Street / Charleville Avenue with 73 tranquil en-suite rooms, fresh Harari coffee, steam & sauna, and 24-hour Ethiopian warmth.',
      exploreRooms: 'Explore Rooms',
      bookYourStay: 'Book Stay',
      checkIn: 'Check-in',
      checkOut: 'Check-out',
      guests: 'Guests',
      roomType: 'Room Type',
      anyRoom: 'All Room Categories',
      searchAvailability: 'Check Availability',
      guestSingular: 'Guest',
      guestPlural: 'Guests',
    },
    welcome: {
      kicker: 'Warm Ethiopian Hospitality',
      title: 'Welcome to Wonderland Hotel',
      body: 'Located on Amir Mahfuz Street (Charleville Avenue, 846J+PGX) directly opposite the Harari Regional President’s Office and 50 meters outside the historic Harar Gate, Wonderland Hotel offers 73 quiet en-suite rooms with round-the-clock reception care.',
      establishedBadge: 'Established 2014',
      capacityBadge: '73 En-Suite Rooms',
      locationBadge: '50m from Jugol Gate',
      discoverMore: 'Our Heritage Story',
      checkInLabel: 'Check-in',
      checkOutLabel: 'Check-out',
      quietHoursLabel: 'Quiet Hours',
      availabilityLabel: 'Front Desk',
      alwaysOpen: 'Open 24 Hours',
    },
    highlights: {
      kicker: 'Thoughtful Comfort',
      title: 'Guest Amenities & Services',
      subtitle:
        'Every stay pairs quiet nights with freshly prepared dining, Harari coffee culture, and practical travel conveniences.',
      items: [
        {
          title: '73 En-Suite Rooms',
          detail: 'Standard Single, Standard Double, Twin, and Harari Suites with hot-water bathrooms.',
        },
        {
          title: 'Complimentary Buffet Breakfast',
          detail: 'Fresh daily morning buffet served in our dining hall with local and continental choices.',
        },
        {
          title: 'On-Site Restaurant & Bar',
          detail: 'Ethiopian specialties, spiced grilled dishes, and welcoming evening dining.',
        },
        {
          title: 'Ground-Floor Cafe',
          detail: 'Freshly roasted Harari coffee, espresso, teas, and chilled natural fruit juices all day.',
        },
        {
          title: 'Steam Room & Sauna',
          detail: 'Restorative steam, sauna, and enclosed hydro-shower facilities for deep relaxation.',
        },
        {
          title: 'Free Wi-Fi & Private Parking',
          detail: 'Complimentary wireless internet throughout the hotel plus 24-hour guarded private parking.',
        },
        {
          title: 'Same-Day Laundry Service',
          detail: 'Dependable washing, pressing, and garment care available right through reception.',
        },
        {
          title: 'Dire Dawa Airport Transfers',
          detail: 'Private pickup and drop-off between Dire Dawa Airport (55 km) and Harar upon request.',
        },
      ],
    },
    rooms: {
      kicker: 'Accommodations',
      title: 'Rooms & Harari Suites',
      subtitle:
        'Choose from calm single rooms, classic doubles, flexible twin rooms, or spacious Harari suites—each with complimentary breakfast.',
      rateNotice:
        'Published nightly rates are in Ethiopian Birr (ETB) and include daily buffet breakfast. Reserve directly with no online card charge.',
      filterAll: 'All Rooms',
      filterSolo: 'Solo (1 Guest)',
      filterDoubleTwin: 'Double & Twin (2–3)',
      filterSuite: 'Harari Suite (Up to 4)',
      breakfastIncluded: 'Complimentary daily buffet breakfast included',
      nonRefundable: 'Non-refundable',
      freeCancellation: 'Free cancellation',
      perNight: '/ night',
      upToGuests: 'Up to',
      availableNow: 'available today',
      reserveRoom: 'Reserve Room',
      facilitiesTitle: 'Room Comforts',
    },
    dining: {
      kicker: 'Culinary & Relaxation',
      title: 'Dining, Harari Coffee & Wellness',
      subtitle:
        'Start your morning with fresh Harari coffee and buffet breakfast, dine on regional specialties, and unwind in our steam & sauna.',
    },
    explore: {
      kicker: 'Cultural Heritage Gateway',
      title: 'Explore Historic Harar from Our Doorstep',
      subtitle:
        'Centered at 846J+PGX on Charleville Avenue across from the Harari Regional President’s Office, Wonderland Hotel places UNESCO-listed Jugol just steps away.',
      plusCodeLabel: 'Plus Code: 846J+PGX, Charleville Ave, Harar',
      mapTitle: 'Harar Heritage & Hotel Location Guide',
      mapHint: 'Tap any landmark pin to see walking distance and arrival directions.',
      airportBannerTitle: 'Arriving via Dire Dawa Airport (DIR · 55 km)',
      airportBannerBody:
        'Private airport pickup and drop-off from Dire Dawa Airport (approx. 55 km away) can be arranged 24 hours through our front desk.',
      directionsLabel: 'Directions from Wonderland Hotel',
      openInMaps: 'Open 846J+PGX in Google Maps',
    },
    gallery: {
      kicker: 'Authentic Photography',
      title: 'Inside Wonderland Hotel',
      subtitle:
        'Browse 17 real photographs across our exterior, 24-hour lobby, guest rooms, dining hall, and steam facilities.',
      categories: {
        all: 'All',
        rooms: 'Rooms',
        exteriorLobby: 'Exterior & Lobby',
        diningWellness: 'Dining & Wellness',
      },
      swipeHint: 'Swipe left or right to browse photos',
      closeLightbox: 'Close photo viewer',
      prevPhoto: 'Previous photo',
      nextPhoto: 'Next photo',
    },
    booking: {
      kicker: 'Direct Hotel Reservations',
      title: 'Reserve Your Stay in Harar',
      subtitle:
        'Select your dates, room type, and preferred rate for an instant booking summary and direct front-desk confirmation.',
      modalTitle: 'Book Your Stay at Wonderland Hotel',
      modalSubtitle: 'Instant reservation summary · Confirm directly with our 24-hour reception.',
      inquiryNotice:
        'No card prepayment is required here. Submit your stay details to receive an instant booking reference and confirm by phone or WhatsApp.',
      fullName: 'Guest Name',
      phone: 'Phone Number',
      email: 'Email Address (Optional)',
      emailOptionalHint: 'Used only for written confirmation',
      checkIn: 'Check-in Date',
      checkOut: 'Check-out Date',
      roomType: 'Room Type',
      ratePlan: 'Rate Option',
      guests: 'Guests',
      specialRequests: 'Special Requests (Dire Dawa pickup, arrival time, room note)',
      specialRequestsPlaceholder: 'Need Dire Dawa Airport pickup (55 km) or late check-in...',
      submitInquiry: 'Confirm Booking Request',
      submitting: 'Preparing Booking Summary...',
      summaryTitle: 'Stay Summary',
      nightsLabel: 'Length of Stay',
      nightSingular: 'night',
      nightsPlural: 'nights',
      nightlyRateLabel: 'Nightly Rate',
      estimatedTotal: 'Estimated Total',
      policiesTitle: 'Hotel Hours & Policies',
      policyCheckInOut: 'Check-in from 13:00 · Check-out by 11:00',
      policyQuietHours: 'Quiet Hours observed 22:00–07:00',
      policyRates: 'Payment is settled directly at the hotel reception upon arrival or confirmation.',
      directContactTitle: 'Confirm Instantly with Reception',
      callReception: 'Call +251 98 566 4545',
      whatsappConcierge: 'Confirm via WhatsApp',
      confirmedTitle: 'Booking Request Ready',
      confirmedSubtitle: 'Your stay summary is saved. Tap below to confirm immediately by phone or WhatsApp.',
      referenceLabel: 'Booking Reference',
      newInquiry: 'Book Another Room',
      closeModal: 'Close booking window',
      lookupTitle: 'Check Your Existing Booking',
      lookupRefPlaceholder: 'Reference (e.g. WL-261041)',
      lookupContactPlaceholder: 'Email or last 6 phone digits',
      lookupButton: 'Find Booking',
    },
    about: {
      kicker: 'Serving Travelers Since 2014',
      title: 'Rooted in Harar’s Warmth & Heritage',
      storyLead:
        'Since 2014, Wonderland Hotel has been a trusted home in eastern Ethiopia for heritage travelers, families, diplomats, and business guests.',
      storyBody1:
        'Standing across from the Harari Regional President’s Office on Amir Mahfuz Street (Charleville Avenue), our property pairs multi-story hotel convenience with effortless walking access to UNESCO-recognized Jugol.',
      storyBody2:
        'With 73 en-suite rooms, complimentary buffet breakfast, a vibrant ground-floor coffee & fresh juice cafe, laundry service, and restorative steam & sauna, we keep your Harar stay comfortable day and night.',
      pillars: [
        {
          title: '50m to Jugol Gate',
          body: 'Step right out onto Charleville Avenue for sunrise walks and evening market visits.',
        },
        {
          title: '24-Hour Welcome',
          body: 'Around-the-clock front desk care, private guarded parking, and Dire Dawa transfers.',
        },
        {
          title: 'Peaceful Nights',
          body: 'Quiet hours from 22:00 to 07:00, hot showers, blackout drapes, and reliable Wi-Fi.',
        },
      ],
      reviewsTitle: 'Guest Voices',
      reviewsSubtitle: 'Reflections shared by travelers who stayed with us in Harar.',
    },
    contact: {
      kicker: '24-Hour Front Desk',
      title: 'Visit or Contact Us',
      subtitle:
        'Call or message our Harar reception desk anytime for room availability, Dire Dawa airport transfers, or group dining.',
      addressLabel: 'Hotel Location',
      addressValue:
        'Amir Mahfuz Street / Charleville Ave (846J+PGX), opposite Harari Regional President’s Office, 50m outside Harar Gate (Jugol), Harar, Ethiopia',
      phoneLabel: '24-Hour Phone & WhatsApp',
      hoursLabel: 'Reception Availability',
      socialLabel: 'Official Facebook Page',
      facebookCta: 'Wonderland Hotel on Facebook',
      formTitle: 'Message Our Front Desk',
      subjectLabel: 'Subject',
      messageLabel: 'Your Message',
      sendMessage: 'Send Message',
      sentSuccess: 'Thank you—your message has reached our front desk and we will respond shortly.',
    },
    footer: {
      tagline: 'Warm Ethiopian hospitality 50 meters outside historic Jugol Gate.',
      quickLinks: 'Explore Hotel',
      guestInfo: 'Guest Policies',
      managementAccess: 'Portal & Help',
      guestPortalLink: 'Guest & Staff Portal →',
      rights: 'Wonderland Hotel Harar. All rights reserved.',
    },
  },
  am: {
    brandName: 'ዎንደርላንድ ሆቴል',
    nav: {
      home: 'መነሻ',
      rooms: 'ክፍሎች',
      dining: 'ምግብ እና ጤና',
      explore: 'ሐረርን ይጎብኙ',
      gallery: 'ፎቶዎች',
      about: 'ስለ እኛ',
      contact: 'ያግኙን',
      portal: 'ፖርታል',
      bookStay: 'አሁን ይያዙ',
    },
    mobileBar: {
      callFrontDesk: 'ወደ እንግዳ መቀበያ ይደውሉ',
      bookStay: 'ክፍል ይያዙ',
    },
    hero: {
      kicker: 'ሐረር፣ ኢትዮጵያ · 846J+PGX · ከጁጎል በር 50 ሜትር',
      headline: 'በታሪካዊቷ ሐረር እምብርት ምቾትን እና የኢትዮጵያን እንግዳ ተቀባይነት ያግኙ።',
      subtext:
        'በአሚር ማህፉዝ ጎዳና / ቻርልቪል አቬኑ ላይ 73 ምቹ መኝታ ክፍሎች፣ ትኩስ የሐረር ቡና፣ የእንፋሎትና ሳውና አገልግሎት እና የ24 ሰዓት እንክብካቤ።',
      exploreRooms: 'ክፍሎችን ይመልከቱ',
      bookYourStay: 'ክፍል ይያዙ',
      checkIn: 'መግቢያ ቀን',
      checkOut: 'መውጫ ቀን',
      guests: 'እንግዶች',
      roomType: 'የክፍል ዓይነት',
      anyRoom: 'ሁሉም የክፍል ዓይነቶች',
      searchAvailability: 'ክፍል ይፈልጉ',
      guestSingular: 'እንግዳ',
      guestPlural: 'እንግዶች',
    },
    welcome: {
      kicker: 'የኢትዮጵያ እንግዳ ተቀባይነት',
      title: 'ወደ ዎንደርላንድ ሆቴል እንኳን በደህና መጡ',
      body: 'በአሚር ማህፉዝ ጎዳና (ቻርልቪል አቬኑ፣ 846J+PGX) ከሐረሪ ክልል ፕሬዚዳንት ጽ/ቤት ፊት ለፊት እና ከጁጎል በር 50 ሜትር ርቀት ላይ የሚገኘው ዎንደርላንድ ሆቴል 73 ምቹ መኝታ ክፍሎችን ከ24 ሰዓት አገልግሎት ጋር ያቀርባል።',
      establishedBadge: 'ከ2014 ጀምሮ',
      capacityBadge: '73 የግል መታጠቢያ ያላቸው ክፍሎች',
      locationBadge: 'ከጁጎል በር 50 ሜትር',
      discoverMore: 'ስለ ታሪካችን',
      checkInLabel: 'መግቢያ ሰዓት',
      checkOutLabel: 'መውጫ ሰዓት',
      quietHoursLabel: 'የጸጥታ ሰዓታት',
      availabilityLabel: 'እንግዳ መቀበያ',
      alwaysOpen: '24 ሰዓት ክፍት',
    },
    highlights: {
      kicker: 'የተሟላ ምቾት',
      title: 'የሆቴሉ ዋና ዋና አገልግሎቶች',
      subtitle: 'ለስራ፣ ለእረፍት እና የሐረርን ታሪካዊ ቅርስ ለመጎብኘት የሚያስፈልግዎ ሁሉ በአንድ ቦታ።',
      items: [
        {
          title: '73 የግል መታጠቢያ ያላቸው ክፍሎች',
          detail: 'ነጠላ፣ ባለ ሁለት፣ ትዊን እና የሐረሪ ስዊት ክፍሎች ከሙቅ ውሃ ሻወር ጋር።',
        },
        {
          title: 'ነጻ የቁርስ ቡፌ',
          detail: 'በየቀኑ ጠዋት በዋናው ሬስቶራንታችን የሀገር ውስጥ እና ዓለም አቀፍ ቁርስ ይቀርባል።',
        },
        {
          title: 'ሬስቶራንት እና ባር',
          detail: 'ባህላዊ የኢትዮጵያ ምግቦች እና የተለያዩ መጠጦች የሚቀርቡበት ሰፊ አዳራሽ።',
        },
        {
          title: 'የምድር ወለል ካፌ (ቡና እና ጁስ)',
          detail: 'ትኩስ የሐረር ቡና፣ ኤስፕሬሶ፣ ሻይ እና የተፈጥሮ ፍራፍሬ ጁስ ቀኑን ሙሉ ይቀርባል።',
        },
        {
          title: 'የእንፋሎት መታጠቢያ እና ሳውና',
          detail: 'ከጉብኝት በኋላ ሰውነትዎን ለማሳረፍ የሚያገለግል የእንፋሎት እና የሳውና ክፍል።',
        },
        {
          title: 'ነጻ ዋይፋይ እና የግል መኪና ማቆሚያ',
          detail: 'በመላው ሆቴል አስተማማኝ ዋይፋይ እና 24 ሰዓት የሚጠበቅ የግል መኪና ማቆሚያ።',
        },
        {
          title: 'የልብስ ማጠቢያ (ላውንደሪ) አገልግሎት',
          detail: 'ፈጣንና ጥራት ያለው የልብስ ማጠብና መተኮስ አገልግሎት በእንግዳ መቀበያ በኩል።',
        },
        {
          title: 'የድሬዳዋ አየር ማረፊያ ትራንስፖርት',
          detail: 'ከድሬዳዋ አየር ማረፊያ (55 ኪ.ሜ) ወደ ሆቴሉ የሚያደርስ አገልግሎት በቅድመ ትዕዛዝ።',
        },
      ],
    },
    rooms: {
      kicker: 'የእንግዳ ማረፊያዎች',
      title: 'ክፍሎች እና ሐረሪ ስዊቶች',
      subtitle: 'ሁሉም 73ቱ ክፍሎቻችን ንጹህ መታጠቢያ፣ ምቹ አልጋ እና ዕለታዊ ነጻ የቁርስ ቡፌ ያካትታሉ።',
      rateNotice:
        'የተጠቀሱት ዋጋዎች በኢትዮጵያ ብር (ETB) ሲሆኑ ነጻ የቁርስ ቡፌን ያካትታሉ። ያለምንም የመስመር ላይ ክፍያ በቀጥታ ይያዙ።',
      filterAll: 'ሁሉም ክፍሎች',
      filterSolo: 'ነጠላ (1 እንግዳ)',
      filterDoubleTwin: 'ባለ ሁለት / ትዊን (2–3)',
      filterSuite: 'ሐረሪ ስዊት (እስከ 4)',
      breakfastIncluded: 'ዕለታዊ ነጻ የቁርስ ቡፌ ያካትታል',
      nonRefundable: 'ተመላሽ የማይደረግ',
      freeCancellation: 'በነጻ የሚሰረዝ',
      perNight: '/ በአንድ ሌሊት',
      upToGuests: 'እስከ',
      availableNow: 'ዛሬ ዝግጁ ናቸው',
      reserveRoom: 'ክፍል ይያዙ',
      facilitiesTitle: 'የክፍል መገልገያዎች',
    },
    dining: {
      kicker: 'ምግብ እና መዝናኛ',
      title: 'ሬስቶራንት፣ የሐረር ቡና እና ጤና',
      subtitle: 'ከጠዋቱ ትኩስ የሐረር ቡና እና የቁርስ ቡፌ ጀምሮ እስከ ምሽት እራት እና ሳውና ድረስ።',
    },
    explore: {
      kicker: 'የባህል እና ታሪክ መግቢያ',
      title: 'ታሪካዊቷን ሐረርን ከሆቴላችን ደጃፍ ይጎብኙ',
      subtitle:
        'በቻርልቪል አቬኑ (846J+PGX) ከሐረሪ ክልል ፕሬዚዳንት ጽ/ቤት ፊት ለፊት የሚገኘው ዎንደርላንድ ሆቴል ከጁጎል ግንብ የ1 ደቂቃ የእግር ጉዞ ርቀት ላይ ነው።',
      plusCodeLabel: 'Plus Code: 846J+PGX, Charleville Ave, Harar',
      mapTitle: 'የሐረር ታሪካዊ ቦታዎች እና የሆቴሉ ካርታ',
      mapHint: 'የእግር ርቀቱን እና አቅጣጫውን ለማየት ቦታዎቹን ይምረጡ።',
      airportBannerTitle: 'በድሬዳዋ አየር ማረፊያ (DIR · 55 ኪ.ሜ) ለሚመጡ',
      airportBannerBody:
        'ከድሬዳዋ አየር ማረፊያ (55 ኪ.ሜ ገደማ) የግል የትራንስፖርት አገልግሎት በ24 ሰዓት የእንግዳ መቀበያችን በኩል ማዘጋጀት ይቻላል።',
      directionsLabel: 'ከዎንደርላንድ ሆቴል አቅጣጫ',
      openInMaps: '846J+PGX በጉግል ካርታ ይክፈቱ',
    },
    gallery: {
      kicker: 'እውነተኛ የሆቴሉ ፎቶዎች',
      title: 'በዎንደርላንድ ሆቴል ውስጥ',
      subtitle: 'ሁሉም 17 ፎቶዎች የሆቴላችንን ህንጻ፣ ሎቢ፣ የመኝታ ክፍሎች፣ ሬስቶራንት እና መታጠቢያዎች በእውነታው ያሳያሉ።',
      categories: {
        all: 'ሁሉም',
        rooms: 'ክፍሎች',
        exteriorLobby: 'ውጫዊ ገጽታ እና ሎቢ',
        diningWellness: 'ምግብ እና ጤና',
      },
      swipeHint: 'ፎቶዎችን ለመቀያየር ወደ ግራ ወይም ቀኝ ያንሸራትቱ',
      closeLightbox: 'ፎቶውን ዝጋ',
      prevPhoto: 'ቀዳሚ ፎቶ',
      nextPhoto: 'ቀጣይ ፎቶ',
    },
    booking: {
      kicker: 'ቀጥታ የሆቴል ክፍል መያዣ',
      title: 'በሐረር የሆቴል ክፍልዎን ይያዙ',
      subtitle: 'የሚቆዩበትን ቀን፣ የክፍል ዓይነት እና የዋጋ አማራጭ በመምረጥ ወዲያውኑ የመያዣ ማጠቃለያ ያግኙ።',
      modalTitle: 'በዎንደርላንድ ሆቴል ክፍል ይያዙ',
      modalSubtitle: 'ፈጣን የቆይታ ማጠቃለያ · ከ24 ሰዓት እንግዳ መቀበያ ጋር በቀጥታ ያረጋግጡ።',
      inquiryNotice:
        'በዚህ ገጽ የካርድ ክፍያ አያስፈልግም። የቆይታ መረጃዎን በመላክ መለያ ቁጥር አግኝተው በስልክ ወይም በዋትስአፕ ያረጋግጡ።',
      fullName: 'የእንግዳ ስም',
      phone: 'ስልክ ቁጥር',
      email: 'ኢሜይል (አማራጭ)',
      emailOptionalHint: 'ለጽሑፍ ማረጋገጫ ብቻ',
      checkIn: 'መግቢያ ቀን',
      checkOut: 'መውጫ ቀን',
      roomType: 'የክፍል ዓይነት',
      ratePlan: 'የዋጋ አማራጭ',
      guests: 'እንግዶች',
      specialRequests: 'ልዩ ጥያቄዎች (የድሬዳዋ ትራንስፖርት፣ የመምጫ ሰዓት)',
      specialRequestsPlaceholder: 'የድሬዳዋ አየር ማረፊያ ትራንስፖርት ወይም ቀደም ያለ ቁርስ ከፈለጉ...',
      submitInquiry: 'የክፍል መያዣ ጥያቄ አረጋግጥ',
      submitting: 'በማዘጋጀት ላይ...',
      summaryTitle: 'የቆይታ ማጠቃለያ',
      nightsLabel: 'የቆይታ ቀናት',
      nightSingular: 'ሌሊት',
      nightsPlural: 'ሌሊቶች',
      nightlyRateLabel: 'የአንድ ሌሊት ዋጋ',
      estimatedTotal: 'ግምታዊ ጠቅላላ ዋጋ',
      policiesTitle: 'የሆቴሉ ሰዓታት እና ደንቦች',
      policyCheckInOut: 'መግቢያ ከ13:00 ጀምሮ · መውጫ እስከ 11:00',
      policyQuietHours: 'የጸጥታ ሰዓታት ከ22:00–07:00 ይከበራሉ',
      policyRates: 'ክፍያ በሆቴሉ እንግዳ መቀበያ በኩል ሲደርሱ ወይም ሲረጋገጥ ይፈጸማል።',
      directContactTitle: 'ከእንግዳ መቀበያ ጋር ወዲያውኑ ያረጋግጡ',
      callReception: 'ይደውሉ +251 98 566 4545',
      whatsappConcierge: 'በዋትስአፕ ያረጋግጡ',
      confirmedTitle: 'የክፍል መያዣ ጥያቄዎ ተዘጋጅቷል',
      confirmedSubtitle: 'የቆይታ ማጠቃለያዎ ተመዝግቧል። በስልክ ወይም በዋትስአፕ ወዲያውኑ ያረጋግጡ።',
      referenceLabel: 'የመያዣ መለያ ቁጥር',
      newInquiry: 'ሌላ ክፍል ይያዙ',
      closeModal: 'መስኮቱን ዝጋ',
      lookupTitle: 'ያለዎትን የክፍል መያዣ ይፈልጉ',
      lookupRefPlaceholder: 'መለያ ቁጥር (ለምሳሌ WL-261041)',
      lookupContactPlaceholder: 'ኢሜይል ወይም የስልክ መጨረሻ 6 ቁጥሮች',
      lookupButton: 'መያዣ ፈልግ',
    },
    about: {
      kicker: 'ከ2014 ጀምሮ የቆየ አገልግሎት',
      title: 'በሐረር እንግዳ ተቀባይነት እና ታሪክ የተገነባ',
      storyLead:
        'በ2014 ከተመሰረተ ጀምሮ ዎንደርላንድ ሆቴል ቱሪስቶችን፣ ቤተሰቦችን እና የስራ እንግዶችን በክብር ሲያስተናግድ ቆይቷል።',
      storyBody1:
        'በአሚር ማህፉዝ ጎዳና ከሐረሪ ክልል ፕሬዚዳንት ጽ/ቤት ፊት ለፊት የሚገኘው ሆቴላችን ዘመናዊ ምቾትን ከዩኔስኮ ቅርስ ከሆነችው ጁጎል ጋር ያገናኛል።',
      storyBody2:
        '73 ምቹ መኝታ ክፍሎች፣ ነጻ የቁርስ ቡፌ፣ የምድር ወለል ካፌ፣ የልብስ ማጠቢያ አገልግሎት እና የእንፋሎትና የሳውና አገልግሎት አለን።',
      pillars: [
        {
          title: 'ከጁጎል በር 50 ሜትር',
          body: 'ለማለዳ እና ለምሽት የጁጎል ጉብኝት ከሆቴሉ ደጃፍ በእግር መጓዝ ይቻላል።',
        },
        {
          title: 'የ24 ሰዓት እንክብካቤ',
          body: 'ቀንና ሌሊት የሚሰራ እንግዳ መቀበያ፣ የጥበቃ መኪና ማቆሚያ እና የትራንስፖርት ድጋፍ።',
        },
        {
          title: 'ሰላማዊ ማረፊያ',
          body: 'ከ22:00 እስከ 07:00 የጸጥታ ሰዓት፣ ሙቅ ውሃ ሻወር እና ፈጣን ዋይፋይ።',
        },
      ],
      reviewsTitle: 'የእንግዶች አስተያየት',
      reviewsSubtitle: 'በዎንደርላንድ ሆቴል ያረፉ እንግዶች የሰጡት እውነተኛ ምስክርነት።',
    },
    contact: {
      kicker: 'የ24 ሰዓት እንግዳ መቀበያ',
      title: 'ያግኙን እና አድራሻችን',
      subtitle: 'ለክፍል መረጃ፣ ለድሬዳዋ አየር ማረፊያ ትራንስፖርት ወይም ለቡድን ምሳ በማንኛውም ሰዓት ያግኙን።',
      addressLabel: 'የሆቴሉ አድራሻ',
      addressValue:
        'አሚር ማህፉዝ ጎዳና / ቻርልቪል አቬኑ (846J+PGX)፣ ከሐረሪ ክልል ፕሬዚዳንት ጽ/ቤት ፊት ለፊት፣ ከሐረር በር (ጁጎል) 50 ሜትር ርቀት፣ ሐረር፣ ኢትዮጵያ',
      phoneLabel: 'የ24 ሰዓት ስልክ እና ዋትስአፕ',
      hoursLabel: 'የእንግዳ መቀበያ ሰዓት',
      socialLabel: 'ኦፊሴላዊ የፌስቡክ ገጽ',
      facebookCta: 'ዎንደርላንድ ሆቴልን በፌስቡክ ይጎብኙ',
      formTitle: 'ለእንግዳ መቀበያው መልዕክት ይላኩ',
      subjectLabel: 'ርዕስ',
      messageLabel: 'መልዕክትዎ',
      sendMessage: 'መልዕክት ላክ',
      sentSuccess: 'መልዕክትዎ ለዎንደርላንድ ሆቴል እንግዳ መቀበያ ደርሷል። በቅርቡ ምላሽ እንሰጥዎታለን።',
    },
    footer: {
      tagline: 'በታሪካዊው የጁጎል በር አጠገብ ምቾት፣ ባህል እና የ24 ሰዓት የኢትዮጵያ እንግዳ ተቀባይነት።',
      quickLinks: 'ሆቴሉን ይጎብኙ',
      guestInfo: 'የእንግዳ ደንቦች',
      managementAccess: 'ፖርታል እና እርዳታ',
      guestPortalLink: 'የእንግዳ እና የሰራተኛ ፖርታል →',
      rights: 'ዎንደርላንድ ሆቴል ሐረር። መብቱ በህግ የተጠበቀ ነው።',
    },
  },
  om: {
    brandName: 'Hoteela Waandarlaand',
    nav: {
      home: 'Mana',
      rooms: 'Kutaalee',
      dining: 'Nyaataafi Boqonnaa',
      explore: 'Harar Daawwadhaa',
      gallery: 'Suuraalee',
      about: 'Waa’ee Keenya',
      contact: 'Nu Quunnamaa',
      portal: 'Poortaalii',
      bookStay: 'Amma Qabadhaa',
    },
    mobileBar: {
      callFrontDesk: 'Simannaa Bilbilaa',
      bookStay: 'Amma Qabadhaa',
    },
    hero: {
      kicker: 'Harar, Itoophiyaa · 846J+PGX · Karra Jugol irraa Meetira 50',
      headline: 'Karra Jugol Seena-Qabeessa Biratti — Harar Keessatti Boqonnaa Guutuu',
      subtext:
        'Daandii Amiir Mahfuuz / Charleville Ave irratti kutaalee dhuunfaa 73 tasgabbaa’oo, buna Harar haaraa, istiimii fi saawunaa, akkasumas keessummeessuu Itoophiyaa sa’aatii 24.',
      exploreRooms: 'Kutaalee Ilaalaa',
      bookYourStay: 'Amma Qabadhaa',
      checkIn: 'Guyyaa Seensaa',
      checkOut: 'Guyyaa Bahumsaa',
      guests: 'Keessummoota',
      roomType: 'Gosa Kutaa',
      anyRoom: 'Kutaalee Hunda',
      searchAvailability: 'Bakka Jiru Ilaalaa',
      guestSingular: 'Keessummaa',
      guestPlural: 'Keessummoota',
    },
    welcome: {
      kicker: 'Keessummeessuu Ho’aa Itoophiyaa',
      title: 'Baga Gara Hoteela Waandarlaand Nagaan Dhuftan',
      body: 'Daandii Amiir Mahfuuz / Charleville Avenue (846J+PGX) fuuldura Waajjira Pireezidaantii Naannoo Harariitti fi Karra Jugol irraa meetira 50 qofa irratti argama. Hoteelli Waandarlaand kutaalee qulqulluu 73 fi tajaajila simannaa sa’aatii 24 isiniif dhiyeessa.',
      establishedBadge: 'Bara 2014 Hundeeffame',
      capacityBadge: 'Kutaalee Dhuunfaa 73',
      locationBadge: 'Karra Jugol irraa 50m',
      discoverMore: 'Seenaa Keenya',
      checkInLabel: 'Sa’aatii Seensaa',
      checkOutLabel: 'Sa’aatii Bahumsaa',
      quietHoursLabel: 'Sa’aatii Tasgabbii',
      availabilityLabel: 'Simannaa',
      alwaysOpen: 'Sa’aatii 24 Banaa',
    },
    highlights: {
      kicker: 'Boqonnaa Guutuu',
      title: 'Tajaajilaafi Faayidaalee Hoteelaa',
      subtitle:
        'Turtii keessan Harar keessatti mijataa gochuuf nyaata qulqulluu, aadaa buna Harar fi tajaajila boqonnaa guutuu qopheessineerra.',
      items: [
        {
          title: 'Kutaalee Dhuunfaa 73',
          detail: 'Kutaa Qeenxee, Kutaa Dachaa, Twin fi Iswiitii Harar mana dhiqannaa bishaan ho’aa waliin.',
        },
        {
          title: 'Ciree Bufeetii Bilisaa',
          detail: 'Guyyaa hundaa ganama galma nyaataa keenyatti ciree aadaa fi ammayyaa bilisaan dhiyaatu.',
        },
        {
          title: 'Reestooraantii fi Baarii',
          detail: 'Nyaata aadaa Harar fi Itoophiyaa, foon waadamee fi dhugaatii garaagaraa.',
        },
        {
          title: 'Kaaffee Darbii Lafaa (Bunaafi Juusii)',
          detail: 'Buna Harar haaraa akaa’ame, ispreesoo, shaayii fi juusii muduraa qulqulluu guyyaa guutuu.',
        },
        {
          title: 'Kutaa Istiimii fi Saawunaa',
          detail: 'Daawwannaa Jugol booda qaama keessan boqochiisuuf tajaajila istiimii fi saawunaa.',
        },
        {
          title: 'Wi-Fi Bilisaa fi Dhaabbii Konkolaataa',
          detail: 'Interneetii ariifataa hoteela guutuu keessattii fi dhaabbii konkolaataa eegumsa sa’aatii 24 qabu.',
        },
        {
          title: 'Tajaajila Miiccaa Uffataa',
          detail: 'Uffata miicuu fi kaawuyaa gochuu ariifataa karaa simannaa keenyaa argattu.',
        },
        {
          title: 'Tiraanspoortii Buufata Xiyyaaraa Dirre Dhawaa',
          detail: 'Buufata Xiyyaaraa Dirre Dhawaa (km 55) irraa gara hoteelaatti geejjiba dhuunfaa qopheessina.',
        },
      ],
    },
    rooms: {
      kicker: 'Bakka Boqonnaa',
      title: 'Kutaalee fi Iswiitota Hararii',
      subtitle:
        'Kutaalee qeenxee tasgabbaa’oo, dachaa, siree lamaa (twin) yookaan Iswiitii Harar keessaa filadhaa — hundi ciree bilisaa qabu.',
      rateNotice:
        'Gatiin halkan tokkoo Birrii Itoophiyaatiin (ETB) kan kaa’ame yoo ta’u ciree bufeetii bilisaa dabalata. Kaffaltii kaardii osoo hin gaafatin amma qabadhaa.',
      filterAll: 'Kutaalee Hunda',
      filterSolo: 'Qeenxee (Nama 1)',
      filterDoubleTwin: 'Dachaa fi Twin (2–3)',
      filterSuite: 'Iswiitii Harar (Hamma 4)',
      breakfastIncluded: 'Ciree bufeetii guyyaa hundaa bilisaa dabalata',
      nonRefundable: 'Kan hin deebine',
      freeCancellation: 'Bilisaan haquu danda’ama',
      perNight: '/ halkan tokko',
      upToGuests: 'Hamma',
      availableNow: 'har’a qophaa’aa dha',
      reserveRoom: 'Amma Qabadhaa',
      facilitiesTitle: 'Meeshaalee Kutaa Keessaa',
    },
    dining: {
      kicker: 'Nyaataafi Boqonnaa',
      title: 'Reestooraantii, Buna Harar fi Fayyaa',
      subtitle:
        'Ganama buna Harar fi ciree bufeetiin eegalaa, nyaata aadaa dhandhamaa, galgala ammoo istiimii fi saawunaan boqodhaa.',
    },
    explore: {
      kicker: 'Balbala Hambaalee Seenaa',
      title: 'Harar Seena-Qabeettii Balbala Keenya Irraa Daawwadhaa',
      subtitle:
        'Bakka 846J+PGX Charleville Avenue irratti fuuldura Waajjira Pireezidaantii Naannoo Harariitti kan argamu Hoteelli Waandarlaand magaalaa dallaa Jugol irraa tarkaanfii muraasa fagaata.',
      plusCodeLabel: 'Koodii Bakkaa: 846J+PGX, Charleville Ave, Harar',
      mapTitle: 'Qajeelfama Bakka Hoteelaafi Hambaalee Harar',
      mapHint: 'Fageenya miilaa fi kallattii ilaaluuf mallattoo bakkaa cuqaasaa.',
      airportBannerTitle: 'Karaa Buufata Xiyyaaraa Dirre Dhawaa (DIR · km 55)',
      airportBannerBody:
        'Buufata Xiyyaaraa Dirre Dhawaa (km 55 fagaatu) irraa geejjibni dhuunfaa sa’aatii 24 karaa simannaa keenyaa qophaa’uu danda’a.',
      directionsLabel: 'Kallattii Hoteela Waandarlaand Irraa',
      openInMaps: '846J+PGX Google Maps irratti Banaa',
    },
    gallery: {
      kicker: 'Suuraalee Dhugaa',
      title: 'Keessa Hoteela Waandarlaand',
      subtitle:
        'Suuraalee dhugaa 17 bifa hoteelaa, loobii sa’aatii 24, kutaalee ciisichaa, galma nyaataafi kutaa istiimii agarsiisan daawwadhaa.',
      categories: {
        all: 'Hunda',
        rooms: 'Kutaalee',
        exteriorLobby: 'Alafi Loobii',
        diningWellness: 'Nyaataafi Boqonnaa',
      },
      swipeHint: 'Suuraa jijjiiruuf bitaa yookaan mirgatti harkisaa',
      closeLightbox: 'Suuraa cufi',
      prevPhoto: 'Suuraa duraa',
      nextPhoto: 'Suuraa itti aanu',
    },
    booking: {
      kicker: 'Bakka Qabannaa Kallattii',
      title: 'Harar Keessatti Kutaa Keessan Qabadhaa',
      subtitle:
        'Guyyaa turtii, gosa kutaa fi filannoo gatii filachuun ibsa qabannaa battalumatti argadhaa.',
      modalTitle: 'Hoteela Waandarlaanditti Kutaa Qabadhaa',
      modalSubtitle: 'Cuunfaa qabannaa battalumaa · Simannaa sa’aatii 24 waliin mirkaneessaa.',
      inquiryNotice:
        'Asitti kaffaltiin kaardii dursee hin jiru. Odeeffannoo turtii keessanii ergaa; lakkoofsa wabii argattanii bilbilaan yookaan WhatsApp’n mirkaneessaa.',
      fullName: 'Maqaa Guutuu',
      phone: 'Lakkoofsa Bilbilaa',
      email: 'Imeelii (Dirqama Miti)',
      emailOptionalHint: 'Mirkaneessa barreeffamaaf qofa',
      checkIn: 'Guyyaa Seensaa',
      checkOut: 'Guyyaa Bahumsaa',
      roomType: 'Gosa Kutaa',
      ratePlan: 'Filannoo Gatii',
      guests: 'Baay’ina Keessummootaa',
      specialRequests: 'Gaaffii Addaa (Geejjiba Dirre Dhawaa, sa’aatii dhufaatii)',
      specialRequestsPlaceholder: 'Geejjiba Buufata Xiyyaaraa Dirre Dhawaa (km 55) yoo barbaaddan barreessaa...',
      submitInquiry: 'Amma Qabadhaa',
      submitting: 'Qophaa’aa jira...',
      summaryTitle: 'Cuunfaa Turtii Keessanii',
      nightsLabel: 'Bultii',
      nightSingular: 'halkan',
      nightsPlural: 'halkan',
      nightlyRateLabel: 'Gatii Halkan Tokkoo',
      estimatedTotal: 'Walitti Qabaa Tilmaamaa',
      policiesTitle: 'Sa’aatii fi Seera Hoteelaa',
      policyCheckInOut: 'Seensi 13:00 irraa · Bahumsi hanga 11:00',
      policyQuietHours: 'Sa’aatiin tasgabbii 22:00–07:00 eegama',
      policyRates: 'Kaffaltiin yeroo hoteela geessan yookaan mirkanaa’u simannaa irratti raawwatama.',
      directContactTitle: 'Battalumatti Simannaa Waliin Mirkaneessaa',
      callReception: 'Bilbilaa +251 98 566 4545',
      whatsappConcierge: 'WhatsApp’n Mirkaneessaa',
      confirmedTitle: 'Gaaffiin Qabannaa Qophaa’eera',
      confirmedSubtitle:
        'Cuunfaan turtii keessanii galmaa’eera. Bilbilaan yookaan WhatsApp’n battalumatti mirkaneessaa.',
      referenceLabel: 'Lakkoofsa Wabii Qabannaa',
      newInquiry: 'Kutaa Biraa Qabadhaa',
      closeModal: 'Cufi',
      lookupTitle: 'Haala Qabannaa Keessanii Sakatta’aa',
      lookupRefPlaceholder: 'Lakkoofsa Wabii (fkn WL-261041)',
      lookupContactPlaceholder: 'Imeelii ykn lakkoofsa bilbilaa dhumaa 6',
      lookupButton: 'Qabannaa Barbaadi',
    },
    about: {
      kicker: 'Bara 2014 Irraa Eegalee',
      title: 'Ho’inaafi Hambaa Harar Keessatti Hundeeffame',
      storyLead:
        'Bara 2014 irraa eegalee Hoteelli Waandarlaand daawwattoota, maatii fi keessummoota hojii Baha Itoophiyaa dhufaniif bakka boqonnaa amanamaa ta’ee tajaajilaa jira.',
      storyBody1:
        'Daandii Amiir Mahfuuz / Charleville Avenue irratti fuuldura Waajjira Pireezidaantii Naannoo Harariitti argamuun isaa mijatina hoteela ammayyaa fi daawwannaa Jugol kan UNESCO’n galmaa’ee walitti fida.',
      storyBody2:
        'Kutaalee dhuunfaa 73, ciree bufeetii bilisaa, kaaffee buna Harariifi juusii, tajaajila miiccaa uffataafi istiimii-saawunaa qabaachuun halkanii fi guyyaa boqonnaa guutuu isiniif kenna.',
      pillars: [
        {
          title: 'Karra Jugol irraa 50m',
          body: 'Ganamaa fi galgala miilaan deemtanii Jugolii fi gabaa Harar daawwachuuf mijaawaa dha.',
        },
        {
          title: 'Simannaa Sa’aatii 24',
          body: 'Tajaajila halkanii fi guyyaa, dhaabbii konkolaataa eegamaa fi geejjiba Dirre Dhawaa.',
        },
        {
          title: 'Halkan Tasgabbaa’aa',
          body: 'Sa’aatii tasgabbii 22:00–07:00, shaawoorii bishaan ho’aa, golgaafi Wi-Fi amanamaa.',
        },
      ],
      reviewsTitle: 'Yaada Keessummootaa',
      reviewsSubtitle: 'Muuxannoo keessummoota Hoteela Waandarlaand Harar keessa turaniin qoodame.',
    },
    contact: {
      kicker: 'Simannaa Sa’aatii 24',
      title: 'Nu Quunnamaa fi Bakka Keenya',
      subtitle:
        'Odeeffannoo kutaa, geejjiba Buufata Xiyyaaraa Dirre Dhawaa ykn qophii nyaata gareef sa’aatii kamittuu nu quunnamaa.',
      addressLabel: 'Teessoo Hoteelaa',
      addressValue:
        'Daandii Amiir Mahfuuz / Charleville Ave (846J+PGX), fuuldura Waajjira Pireezidaantii Naannoo Harariitti, Karra Jugol irraa meetira 50, Harar, Itoophiyaa',
      phoneLabel: 'Bilbilaafi WhatsApp Sa’aatii 24',
      hoursLabel: 'Sa’aatii Hojii Simannaa',
      socialLabel: 'Fuula Feesbuukii',
      facebookCta: 'Hoteela Waandarlaand Feesbuukii Irratti',
      formTitle: 'Ergaa Kallattiin Ergaa',
      subjectLabel: 'Mata Duree',
      messageLabel: 'Ergaa Keessan',
      sendMessage: 'Ergaa Ergi',
      sentSuccess: 'Galatoomaa — ergaan keessan gara simannaa keenyaatti ergameera; dafnee isiniif deebisna.',
    },
    footer: {
      tagline: 'Karra Jugol Seena-Qabeessa biratti keessummeessuu ho’aa Itoophiyaa sa’aatii 24.',
      quickLinks: 'Hoteela Daawwadhaa',
      guestInfo: 'Seera Keessummootaa',
      managementAccess: 'Poortaalii fi Gargaarsa',
      guestPortalLink: 'Poortaalii Keessummootaa fi Hojjettootaa →',
      rights: 'Hoteela Waandarlaand Harar. Mirgi hundi kan eegame dha.',
    },
  },
};

export function getTranslations(lang: Language): TranslationDictionary {
  return TRANSLATIONS[lang];
}

export function pickLang<T>(lang: Language, enVal: T, amVal: T, omVal: T): T {
  if (lang === 'am') return amVal;
  if (lang === 'om') return omVal;
  return enVal;
}

const ROOM_OM_COPY: Record<
  string,
  { name: string; subtitle: string; description: string; bedConfig: string; facilities: string[] }
> = {
  'cat-single': {
    name: 'Kutaa Qeenxee Idilee',
    subtitle: 'Boqonnaa kophaa tasgabbaa’aa minjaala hojii fi shaawoorii bishaan ho’aa qabu',
    description:
      'Imaltoota kophaa fi keessummoota hojiif Jugol biratti tasgabbii barbaadaniif kan qophaa’e. Lafa mukaa, mana dhiqannaa bishaan ho’aa, TV diriiraa, minibaarii fi ciree bufeetii bilisaa qaba.',
    bedConfig: 'Siree Qeenxee 1',
    facilities: [
      'Mana dhiqannaa dhuunfaa',
      'Shaawoorii bishaan ho’aa',
      'TV diriiraa',
      'Minibaarii',
      'Minjaala hojii',
      'Ciree bilisaa',
    ],
  },
  'cat-double': {
    name: 'Kutaa Dachaa Idilee',
    subtitle: 'Siree mukaa dachaa fi saanduqa iccitii dijitaalaa',
    description:
      'Siree mukaa miidhagaa, uffata qulqulluu, saanduqa iccitii dijitaalaa, bilbila kutaa keessaa, golgaa ifa dhorkuufi ciree bufeetii bilisaa qaba.',
    bedConfig: 'Siree Dachaa 1',
    facilities: [
      'Mana dhiqannaa dhuunfaa',
      'Shaawoorii bishaan ho’aa',
      'Saanduqa iccitii dijitaalaa',
      'TV diriiraa',
      'Minibaarii',
      'Ciree bilisaa',
    ],
  },
  'cat-twin': {
    name: 'Kutaa Twin (Sireen Lama)',
    subtitle: 'Hiriyootaa fi imaltoota waliin deemanitti kan mijatu',
    description:
      'Sireen qeenxee lamaan mijataa, girgiddaa halluu booraa Harar, teessoo boqonnaa, minjaala hojii, TV fi mana dhiqannaa dhuunfaa waliin dhiyaata.',
    bedConfig: 'Siree Qeenxee 2',
    facilities: [
      'Mana dhiqannaa dhuunfaa',
      'Shaawoorii bishaan ho’aa',
      'TV diriiraa',
      'Bakka taa’umsaa',
      'Minjaala hojii',
      'Ciree bilisaa',
    ],
  },
  'cat-suite': {
    name: 'Iswiitii Hararii',
    subtitle: 'Kutaa siree King fi saalona addaa miidhagina Harariin qophaa’e',
    description:
      'Boqonnaa bal’aa maatiifi keessummoota kabajaaf qophaa’e: siree guddicha King, saalona soofaa dhuunfaa, minibaarii, minjaala hojii, shaawoorii istiimii fi ciree bilisaa.',
    bedConfig: 'Siree King 1 + Saalona Soofaa',
    facilities: [
      'Miidhagina aadaa Harar',
      'Saalona soofaa addaa',
      'Mana dhiqannaa & istiimii',
      'Minibaarii',
      'Minjaala hojii',
      'Ciree bilisaa',
    ],
  },
};

export function getLocalizedRoom(room: RoomCategory, lang: Language) {
  if (lang === 'am') {
    return {
      name: room.nameAm,
      subtitle: room.subtitleAm,
      description: room.descriptionAm,
      bedConfig: room.bedConfigAm,
      facilities: room.facilitiesAm,
    };
  }
  if (lang === 'om') {
    const om = ROOM_OM_COPY[room.id];
    if (om) return om;
  }
  return {
    name: room.name,
    subtitle: room.subtitle,
    description: room.description,
    bedConfig: room.bedConfig,
    facilities: room.facilities,
  };
}

const SERVICE_OM_COPY: Record<
  string,
  { title: string; description: string; hours: string; priceNote: string }
> = {
  'srv-restaurant': {
    title: 'Reestooraantii fi Baarii Waandarlaand',
    description:
      'Nyaata aadaa Harar fi Itoophiyaa qulqullinaan qophaa’e, foon waadamee, nyaata idil-addunyaa fi dhugaatii filatamoo dhiyeessa.',
    hours: '06:30 – 22:30 Guyyaa Hundaa',
    priceNote: 'A la carte fi Garee',
  },
  'srv-cafe': {
    title: 'Kaaffee Darbii Lafaa (Buna Harar & Juusii)',
    description:
      'Buna Harar haaraa akaa’ame, ispreesoo, maakiyaatoo, shaayii fi juusii muduraa qulqulluu guyyaa guutuu argattu.',
    hours: '06:00 – 21:00 Guyyaa Hundaa',
    priceNote: 'Keessummoota Hundaaf',
  },
  'srv-breakfast': {
    title: 'Ciree Bufeetii Bilisaa Guyyaa Hundaa',
    description:
      'Bultii hundaa waliin bilisaan dhiyaata: muduraa haaraa, daabboo ho’aa, hanqaaquu, nyaata naannoo fi buna Harar.',
    hours: '06:30 – 10:00 Guyyaa Hundaa',
    priceNote: 'Turtii Keessatti Hammatama',
  },
  'srv-wellness': {
    title: 'Kutaa Istiimii, Saawunaa fi Shaawoorii',
    description:
      'Daandii seena-qabeessa Jugol daawwattanii booda kutaa istiimii fi saawunaa keenyaan qaama keessan boqochiisaa.',
    hours: '08:00 – 21:00 Guyyaa Hundaa',
    priceNote: 'Boqonnaafi Fayyaa',
  },
};

export function getLocalizedService(service: HotelService | undefined, lang: Language) {
  if (!service) return null;
  if (lang === 'am') {
    return {
      title: service.titleAm,
      description: service.descriptionAm,
      hours: service.hours,
      priceNote: service.priceNote,
    };
  }
  if (lang === 'om') {
    const om = SERVICE_OM_COPY[service.id];
    if (om) return om;
  }
  return {
    title: service.title,
    description: service.description,
    hours: service.hours,
    priceNote: service.priceNote,
  };
}

export function getLocalizedAddress(settings: HotelContentSettings, lang: Language): string {
  if (lang === 'am') return settings.addressAm;
  if (lang === 'om') return TRANSLATIONS.om.contact.addressValue;
  return settings.addressEn;
}
