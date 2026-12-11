import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Info,
  MessageCircle,
  Phone,
  Search,
} from 'lucide-react';
import { getLocalizedRoom, type TranslationDictionary } from '../i18n/translations.ts';
import type {
  HotelContentSettings,
  Language,
  PublicUser,
  RatePlan,
  Reservation,
  RoomCategory,
} from '../types/hotel.ts';
import { computeBookingQuote, formatETB } from '../utils/bookingMath.ts';

interface ReservationSectionProps {
  lang: Language;
  t: TranslationDictionary;
  settings: HotelContentSettings;
  categories: RoomCategory[];
  draftBooking: {
    checkIn: string;
    checkOut: string;
    guests: number;
    roomCategoryId: string;
    ratePlan: RatePlan;
  };
  onDraftChange: (next: {
    checkIn: string;
    checkOut: string;
    guests: number;
    roomCategoryId: string;
    ratePlan: RatePlan;
  }) => void;
  authToken: string | null;
  currentUser: PublicUser | null;
  onBookingCreated: (reservation: Reservation) => void;
}

export function ReservationSection({
  lang,
  t,
  settings,
  categories,
  draftBooking,
  onDraftChange,
  authToken,
  currentUser,
  onBookingCreated,
}: ReservationSectionProps) {
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedReservation, setConfirmedReservation] = useState<Reservation | null>(null);

  // Lookup state
  const [lookupRef, setLookupRef] = useState('');
  const [lookupContact, setLookupContact] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<Reservation | null>(null);

  useEffect(() => {
    if (currentUser) {
      setFullName((prev) => prev || currentUser.fullName);
      setPhone((prev) => prev || currentUser.phone);
      setEmail((prev) => prev || currentUser.email);
    }
  }, [currentUser]);

  const selectedCategory =
    categories.find((c) => c.id === draftBooking.roomCategoryId) || categories[0];

  const quote = selectedCategory
    ? computeBookingQuote({
        checkIn: draftBooking.checkIn,
        checkOut: draftBooking.checkOut,
        guests: draftBooking.guests,
        ratePlan: draftBooking.ratePlan,
        category: selectedCategory,
      })
    : { valid: false, nights: 0, nightlyRate: 0, estimatedTotal: 0, error: 'Select a room.' };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!quote.valid) {
      setErrorMsg(quote.error || 'Please check your stay dates and guest count.');
      return;
    }

    setSubmitting(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const res = await fetch('/api/reservations/inquiry', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          fullName,
          phone,
          email,
          checkIn: draftBooking.checkIn,
          checkOut: draftBooking.checkOut,
          roomCategoryId: selectedCategory.id,
          ratePlan: draftBooking.ratePlan,
          guests: draftBooking.guests,
          specialRequests,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Unable to submit booking request.');
        return;
      }
      setConfirmedReservation(data.reservation);
      onBookingCreated(data.reservation);
    } catch {
      setErrorMsg('Network error submitting your booking. Please call +251 98 566 4545.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);
    setLookupLoading(true);
    try {
      const params = new URLSearchParams({
        ref: lookupRef.trim(),
        contact: lookupContact.trim(),
      });
      const res = await fetch(`/api/reservations/lookup?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'Reservation not found.');
        return;
      }
      setLookupResult(data.reservation);
    } catch {
      setLookupError('Unable to check booking status right now.');
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <section id="booking" className="py-14 md:py-24 bg-[#FAF6F0]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9E3B24]">
            {t.booking.kicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#241714]">
            {t.booking.title}
          </h2>
          <p className="text-sm sm:text-base text-[#5C4E44]">{t.booking.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Reservation Form or Confirmation */}
          <div className="lg:col-span-7 bg-white border border-[#E2D6C6] rounded-2xl p-5 sm:p-8 shadow-xs">
            {confirmedReservation ? (
              <div className="space-y-6" data-testid="booking-confirmation">
                <div className="flex items-start gap-3 text-[#1F5E3B] bg-[#ECF7F0] border border-[#BFE2CC] rounded-xl p-4">
                  <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="text-lg font-semibold text-[#163F28]">
                      {t.booking.confirmedTitle}
                    </h3>
                    <p className="text-sm text-[#24593B] mt-1">
                      {t.booking.referenceLabel}:{' '}
                      <strong className="font-mono">{confirmedReservation.referenceCode}</strong>
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-y border-[#EDE3D4] py-5">
                  <div>
                    <dt className="text-xs text-[#6B5E55]">{t.booking.fullName}</dt>
                    <dd className="font-semibold text-[#241714]">{confirmedReservation.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B5E55]">{t.booking.roomType}</dt>
                    <dd className="font-semibold text-[#241714]">
                      {selectedCategory
                        ? getLocalizedRoom(selectedCategory, lang).name
                        : confirmedReservation.roomCategoryName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B5E55]">{t.booking.checkIn}</dt>
                    <dd className="font-semibold text-[#241714] tabular-nums">
                      {confirmedReservation.checkIn}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B5E55]">{t.booking.checkOut}</dt>
                    <dd className="font-semibold text-[#241714] tabular-nums">
                      {confirmedReservation.checkOut} · {confirmedReservation.nights}{' '}
                      {confirmedReservation.nights === 1 ? t.booking.nightSingular : t.booking.nightsPlural}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B5E55]">{t.booking.estimatedTotal}</dt>
                    <dd className="font-semibold text-[#9E3B24] tabular-nums">
                      {formatETB(confirmedReservation.estimatedTotal)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B5E55]">Status</dt>
                    <dd className="font-semibold text-[#241714] capitalize">
                      {confirmedReservation.status.replace('_', ' ')}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedReservation(null);
                      setSpecialRequests('');
                    }}
                    className="min-h-[48px] px-5 text-sm font-semibold bg-[#241714] hover:bg-[#9E3B24] text-white rounded-lg transition-colors"
                  >
                    {t.booking.newInquiry}
                  </button>
                  <a
                    href={`https://wa.me/${settings.whatsappInternational}?text=${encodeURIComponent(
                      `Hello Wonderland Hotel Harar, booking reference ${confirmedReservation.referenceCode} for ${confirmedReservation.checkIn} to ${confirmedReservation.checkOut}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] inline-flex items-center gap-2 px-5 text-sm font-semibold bg-[#1E5E3A] hover:bg-[#17492D] text-white rounded-lg transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>{t.booking.whatsappConcierge}</span>
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex items-start gap-2.5 text-xs text-[#5C4E44] bg-[#F2EAE0] border border-[#DFD2C0] rounded-lg p-3.5">
                  <Info className="w-4 h-4 text-[#9E3B24] shrink-0 mt-0.5" aria-hidden="true" />
                  <p>{t.booking.inquiryNotice}</p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="text-sm text-[#8F1D1D] bg-[#FDF2F2] border border-[#F5C2C2] rounded-lg px-4 py-3"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="res-checkin"
                      className="block text-xs font-semibold text-[#4A3D36] mb-1.5"
                    >
                      {t.booking.checkIn}
                    </label>
                    <input
                      id="res-checkin"
                      type="date"
                      value={draftBooking.checkIn}
                      onChange={(e) =>
                        onDraftChange({ ...draftBooking, checkIn: e.target.value })
                      }
                      required
                      className="w-full min-h-[48px] px-3 text-sm border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="res-checkout"
                      className="block text-xs font-semibold text-[#4A3D36] mb-1.5"
                    >
                      {t.booking.checkOut}
                    </label>
                    <input
                      id="res-checkout"
                      type="date"
                      value={draftBooking.checkOut}
                      onChange={(e) =>
                        onDraftChange({ ...draftBooking, checkOut: e.target.value })
                      }
                      required
                      className="w-full min-h-[48px] px-3 text-sm border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="res-roomtype"
                      className="block text-xs font-semibold text-[#4A3D36] mb-1.5"
                    >
                      {t.booking.roomType}
                    </label>
                    <select
                      id="res-roomtype"
                      value={selectedCategory?.id || ''}
                      onChange={(e) => {
                        const nextCat = categories.find((c) => c.id === e.target.value);
                        const clampedGuests = nextCat
                          ? Math.min(draftBooking.guests, nextCat.maxGuests)
                          : draftBooking.guests;
                        onDraftChange({
                          ...draftBooking,
                          roomCategoryId: e.target.value,
                          guests: clampedGuests,
                        });
                      }}
                      className="w-full min-h-[48px] px-3 text-sm border border-[#D4C5B0] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {getLocalizedRoom(cat, lang).name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="res-guests"
                      className="block text-xs font-semibold text-[#4A3D36] mb-1.5"
                    >
                      {t.booking.guests}
                    </label>
                    <select
                      id="res-guests"
                      value={draftBooking.guests}
                      onChange={(e) =>
                        onDraftChange({ ...draftBooking, guests: Number(e.target.value) })
                      }
                      className="w-full min-h-[48px] px-3 text-sm border border-[#D4C5B0] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                    >
                      {Array.from(
                        { length: selectedCategory?.maxGuests || 4 },
                        (_, idx) => idx + 1
                      ).map((num) => (
                        <option key={num} value={num}>
                          {num} {num === 1 ? t.hero.guestSingular : t.hero.guestPlural}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Rate Plan Selector */}
                <div>
                  <span className="block text-xs font-semibold text-[#4A3D36] mb-1.5">
                    {t.booking.ratePlan}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onDraftChange({ ...draftBooking, ratePlan: 'nonRefundable' })
                      }
                      className={`min-h-[56px] p-3 rounded-lg border text-left transition-colors ${
                        draftBooking.ratePlan === 'nonRefundable'
                          ? 'border-[#9E3B24] bg-[#FAF6F0] ring-1 ring-[#9E3B24]'
                          : 'border-[#D4C5B0] bg-white hover:border-[#8C7B6B]'
                      }`}
                    >
                      <span className="block text-xs text-[#6B5E55]">{t.rooms.nonRefundable}</span>
                      <span className="text-sm font-semibold text-[#241714] tabular-nums">
                        {selectedCategory ? formatETB(selectedCategory.nonRefundablePrice) : '—'}{' '}
                        {t.rooms.perNight}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onDraftChange({ ...draftBooking, ratePlan: 'freeCancellation' })
                      }
                      className={`min-h-[56px] p-3 rounded-lg border text-left transition-colors ${
                        draftBooking.ratePlan === 'freeCancellation'
                          ? 'border-[#C59B43] bg-[#FAF6F0] ring-1 ring-[#C59B43]'
                          : 'border-[#D4C5B0] bg-white hover:border-[#8C7B6B]'
                      }`}
                    >
                      <span className="block text-xs text-[#8C6420]">
                        {t.rooms.freeCancellation}
                      </span>
                      <span className="text-sm font-semibold text-[#241714] tabular-nums">
                        {selectedCategory ? formatETB(selectedCategory.freeCancellationPrice) : '—'}{' '}
                        {t.rooms.perNight}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Guest Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="res-fullname"
                      className="block text-xs font-semibold text-[#4A3D36] mb-1.5"
                    >
                      {t.booking.fullName}
                    </label>
                    <input
                      id="res-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      placeholder="e.g. Samuel Tesfaye"
                      className="w-full min-h-[48px] px-3 text-sm border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="res-phone"
                      className="block text-xs font-semibold text-[#4A3D36] mb-1.5"
                    >
                      {t.booking.phone}
                    </label>
                    <input
                      id="res-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      placeholder="+251 9X XXX XXXX"
                      className="w-full min-h-[48px] px-3 text-sm border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="res-email"
                    className="block text-xs font-semibold text-[#4A3D36] mb-1.5"
                  >
                    {t.booking.email}
                  </label>
                  <input
                    id="res-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full min-h-[48px] px-3 text-sm border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-requests"
                    className="block text-xs font-semibold text-[#4A3D36] mb-1.5"
                  >
                    {t.booking.specialRequests}
                  </label>
                  <textarea
                    id="res-requests"
                    rows={3}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder={t.booking.specialRequestsPlaceholder}
                    className="w-full p-3 text-sm border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] px-6 bg-[#9E3B24] hover:bg-[#822F1C] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  {submitting ? t.booking.submitting : t.booking.submitInquiry}
                </button>
              </form>
            )}
          </div>

          {/* Right: Summary, Policies, Direct Contact & Lookup */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#241714] text-[#FAF6F0] rounded-2xl p-6 sm:p-7 space-y-5">
              <h3 className="font-display text-2xl font-semibold text-white">
                {t.booking.summaryTitle}
              </h3>

              <dl className="space-y-3 text-sm border-b border-white/15 pb-4">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#DED2C1]">{t.booking.roomType}</dt>
                  <dd className="font-medium text-right">
                    {selectedCategory ? getLocalizedRoom(selectedCategory, lang).name : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#DED2C1]">{t.booking.nightsLabel}</dt>
                  <dd className="font-medium tabular-nums">
                    {quote.valid
                      ? `${quote.nights} ${quote.nights === 1 ? t.booking.nightSingular : t.booking.nightsPlural}`
                      : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#DED2C1]">{t.booking.nightlyRateLabel}</dt>
                  <dd className="font-medium tabular-nums">
                    {quote.valid ? formatETB(quote.nightlyRate) : '—'}
                  </dd>
                </div>
              </dl>

              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm text-[#E8C97F] font-medium">
                  {t.booking.estimatedTotal}
                </span>
                <span className="font-display text-3xl font-semibold text-white tabular-nums">
                  {quote.valid ? formatETB(quote.estimatedTotal) : '—'}
                </span>
              </div>

              {!quote.valid && quote.error && (
                <p className="text-xs text-[#F4B8A8]">{quote.error}</p>
              )}

              <div className="pt-4 border-t border-white/15 space-y-2 text-xs text-[#DED2C1]">
                <p className="font-semibold text-[#E8C97F] uppercase tracking-wider">
                  {t.booking.policiesTitle}
                </p>
                <p>{t.booking.policyCheckInOut}</p>
                <p>{t.booking.policyQuietHours}</p>
                <p>{t.booking.policyRates}</p>
              </div>
            </div>

            {/* Direct Reception & WhatsApp */}
            <div className="bg-[#F2EAE0] border border-[#E2D6C6] rounded-2xl p-6 space-y-3">
              <p className="text-sm font-semibold text-[#241714]">
                {t.booking.directContactTitle}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-3 bg-white border border-[#D4C5B0] hover:border-[#241714] text-xs font-semibold text-[#241714] rounded-lg transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#9E3B24]" aria-hidden="true" />
                  <span>{t.booking.callReception}</span>
                </a>
                <a
                  href={`https://wa.me/${settings.whatsappInternational}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-3 bg-[#1E5E3A] hover:bg-[#17492D] text-xs font-semibold text-white rounded-lg transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.booking.whatsappConcierge}</span>
                </a>
              </div>
            </div>

            {/* Reservation Lookup */}
            <form
              onSubmit={handleLookup}
              className="bg-white border border-[#E2D6C6] rounded-2xl p-6 space-y-3"
            >
              <h3 className="text-sm font-semibold text-[#241714]">{t.booking.lookupTitle}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={lookupRef}
                  onChange={(e) => setLookupRef(e.target.value)}
                  placeholder={t.booking.lookupRefPlaceholder}
                  aria-label="Booking reference code"
                  required
                  className="min-h-[48px] px-3 text-xs border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                />
                <input
                  type="text"
                  value={lookupContact}
                  onChange={(e) => setLookupContact(e.target.value)}
                  placeholder={t.booking.lookupContactPlaceholder}
                  aria-label="Email or last 6 phone digits"
                  required
                  className="min-h-[48px] px-3 text-xs border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                />
              </div>
              <button
                type="submit"
                disabled={lookupLoading}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-1.5 bg-[#241714] hover:bg-[#9E3B24] text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.booking.lookupButton}</span>
              </button>

              {lookupError && <p className="text-xs text-[#8F1D1D]">{lookupError}</p>}

              {lookupResult && (
                <div className="p-3 bg-[#FAF6F0] border border-[#E2D6C6] rounded-lg text-xs space-y-1">
                  <p className="font-semibold text-[#241714]">
                    {lookupResult.referenceCode} · {lookupResult.fullName}
                  </p>
                  <p className="text-[#5C4E44]">
                    {lookupResult.roomCategoryName} · {lookupResult.checkIn} to{' '}
                    {lookupResult.checkOut}
                  </p>
                  <p className="text-[#9E3B24] font-semibold capitalize">
                    Status: {lookupResult.status.replace('_', ' ')} · Payment:{' '}
                    {lookupResult.paymentStatus}
                  </p>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
