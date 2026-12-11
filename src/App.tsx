import { useCallback, useEffect, useState } from 'react';
import { AboutAndContact } from './components/AboutAndContact.tsx';
import { DiningAndWellness } from './components/DiningAndWellness.tsx';
import { DirectBookingModal } from './components/DirectBookingModal.tsx';
import { ExploreHararSection } from './components/ExploreHararSection.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { MobileBottomBar } from './components/MobileBottomBar.tsx';
import { Navbar } from './components/Navbar.tsx';
import { PhotoGallery } from './components/PhotoGallery.tsx';
import { ReservationSection } from './components/ReservationSection.tsx';
import { RoomsShowcase } from './components/RoomsShowcase.tsx';
import { WelcomeAndHighlights } from './components/WelcomeAndHighlights.tsx';
import { PortalShell } from './components/portal/PortalShell.tsx';
import { getTranslations } from './i18n/translations.ts';
import type {
  BootstrapStatus,
  GuestReview,
  HotelContentSettings,
  HotelService,
  Language,
  PublicUser,
  RatePlan,
  RoomCategory,
} from './types/hotel.ts';
import { getDefaultCheckInOut } from './utils/bookingMath.ts';

interface PublicBootstrapPayload {
  settings: HotelContentSettings;
  roomCategories: RoomCategory[];
  availableCounts: Record<string, number>;
  services: HotelService[];
  reviews: GuestReview[];
  bootstrapStatus: BootstrapStatus;
}

const LANG_STORAGE_KEY = 'wonderland_lang';

function readInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'am' || saved === 'om') {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return 'en';
}

export default function App() {
  const [lang, setLang] = useState<Language>(readInitialLanguage);
  const [view, setView] = useState<'public' | 'portal'>('public');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  // Auth session held strictly in React memory
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);

  const [publicData, setPublicData] = useState<PublicBootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const defaults = getDefaultCheckInOut();
  const [draftBooking, setDraftBooking] = useState<{
    checkIn: string;
    checkOut: string;
    guests: number;
    roomCategoryId: string;
    ratePlan: RatePlan;
  }>({
    checkIn: defaults.checkIn,
    checkOut: defaults.checkOut,
    guests: 2,
    roomCategoryId: 'cat-double',
    ratePlan: 'freeCancellation',
  });

  const handleChangeLanguage = useCallback((nextLang: Language) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const loadPublicData = useCallback(async () => {
    try {
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) throw new Error('Failed to load hotel data');
      const data: PublicBootstrapPayload = await res.json();
      setPublicData(data);
      setLoadError(null);
      if (data.roomCategories.length > 0) {
        setDraftBooking((prev) => {
          const exists = data.roomCategories.some((c) => c.id === prev.roomCategoryId);
          return exists ? prev : { ...prev, roomCategoryId: data.roomCategories[0].id };
        });
      }
    } catch {
      setLoadError('Unable to load Wonderland Hotel data. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = getTranslations(lang);

  const scrollToSection = (id: string) => {
    setView('public');
    window.requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    });
  };

  if (loading || !publicData) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="font-display text-3xl font-semibold text-[#241714]">Wonderland Hotel</p>
          <p className="text-sm text-[#6B5E55]">
            {loadError || 'Preparing your stay in Harar...'}
          </p>
        </div>
      </div>
    );
  }

  if (view === 'portal') {
    return (
      <PortalShell
        token={authToken}
        user={currentUser}
        bootstrapStatus={publicData.bootstrapStatus}
        categories={publicData.roomCategories}
        onAuthenticated={(token, user) => {
          setAuthToken(token);
          setCurrentUser(user);
        }}
        onUserUpdated={(user) => setCurrentUser(user)}
        onLogout={() => {
          setAuthToken(null);
          setCurrentUser(null);
        }}
        onBackToSite={() => setView('public')}
        onGoToBooking={() => scrollToSection('booking')}
        onPublicDataChanged={loadPublicData}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#241714] overflow-x-clip">
      <Navbar
        lang={lang}
        onToggleLang={handleChangeLanguage}
        t={t}
        currentUser={currentUser}
        onOpenPortal={() => setView('portal')}
        onBookNow={() => setBookingModalOpen(true)}
      />

      <main>
        <HeroSection
          lang={lang}
          t={t}
          categories={publicData.roomCategories}
          initialCheckIn={draftBooking.checkIn}
          initialCheckOut={draftBooking.checkOut}
          onBookStay={() => setBookingModalOpen(true)}
          onSearchAvailability={(params) => {
            const matchedCat = publicData.roomCategories.find(
              (c) => c.id === params.roomCategoryId
            );
            const safeGuests = matchedCat
              ? Math.min(params.guests, matchedCat.maxGuests)
              : params.guests;
            setDraftBooking((prev) => ({
              ...prev,
              checkIn: params.checkIn,
              checkOut: params.checkOut,
              guests: safeGuests,
              roomCategoryId: params.roomCategoryId,
            }));
            setBookingModalOpen(true);
          }}
        />

        <WelcomeAndHighlights lang={lang} t={t} settings={publicData.settings} />

        <RoomsShowcase
          lang={lang}
          t={t}
          categories={publicData.roomCategories}
          availableCounts={publicData.availableCounts}
          onSelectRoom={(categoryId, ratePlan) => {
            const matchedCat = publicData.roomCategories.find((c) => c.id === categoryId);
            setDraftBooking((prev) => ({
              ...prev,
              roomCategoryId: categoryId,
              ratePlan,
              guests: matchedCat ? Math.min(prev.guests, matchedCat.maxGuests) : prev.guests,
            }));
            setBookingModalOpen(true);
          }}
        />

        <DiningAndWellness lang={lang} t={t} services={publicData.services} />

        <ExploreHararSection lang={lang} t={t} />

        <PhotoGallery lang={lang} t={t} />

        <ReservationSection
          lang={lang}
          t={t}
          settings={publicData.settings}
          categories={publicData.roomCategories}
          draftBooking={draftBooking}
          onDraftChange={setDraftBooking}
          authToken={authToken}
          currentUser={currentUser}
          onBookingCreated={() => {
            loadPublicData();
          }}
        />

        <AboutAndContact
          lang={lang}
          t={t}
          settings={publicData.settings}
          reviews={publicData.reviews}
          onOpenPortal={() => setView('portal')}
        />
      </main>

      <MobileBottomBar
        t={t}
        phone={publicData.settings.phone}
        onBookStay={() => setBookingModalOpen(true)}
      />

      <DirectBookingModal
        open={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        lang={lang}
        t={t}
        settings={publicData.settings}
        categories={publicData.roomCategories}
        draftBooking={draftBooking}
        onDraftChange={setDraftBooking}
        authToken={authToken}
        currentUser={currentUser}
        onBookingCreated={() => {
          loadPublicData();
        }}
      />
    </div>
  );
}
