import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, Phone, X } from 'lucide-react';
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

interface DirectBookingModalProps {
  open: boolean;
  onClose: () => void;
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

export function DirectBookingModal({
  open,
  onClose,
  lang,
  t,
  settings,
  categories,
  draftBooking,
  onDraftChange,
  authToken,
  currentUser,
  onBookingCreated,
}: DirectBookingModalProps) {
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedReservation, setConfirmedReservation] = useState<Reservation | null>(null);

  useEffect(() => {
    if (currentUser) {
      setFullName((prev) => prev || currentUser.fullName);
      setPhone((prev) => prev || currentUser.phone);
      setEmail((prev) => prev || currentUser.email);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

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
        setErrorMsg(data.error || 'Unable to save booking request.');
        return;
      }
      setConfirmedReservation(data.reservation);
      onBookingCreated(data.reservation);
    } catch {
      setErrorMsg('Network error saving booking request. Please call +251 98 566 4545.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 bg-[#160D0A]/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="bg-[#FAF6F0] text-[#241714] w-full sm:max-w-2xl max-h-[92vh] rounded-t-3xl sm:rounded-2xl border border-[#DFD2C0] shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#241714] text-[#FAF6F0] flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 id="booking-modal-title" className="font-display text-xl sm:text-2xl font-semibold">
              {t.booking.modalTitle}
            </h2>
            <p className="text-xs text-[#DED2C1] leading-snug mt-0.5">{t.booking.modalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.booking.closeModal}
            className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {confirmedReservation ? (
            <div className="space-y-5" data-testid="modal-booking-confirmation">
              <div className="flex items-start gap-3 text-[#1F5E3B] bg-[#ECF7F0] border border-[#BFE2CC] rounded-xl p-4">
                <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-lg font-semibold text-[#163F28]">
                    {t.booking.confirmedTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#24593B] mt-1">
                    {t.booking.confirmedSubtitle}
                  </p>
                  <p className="text-sm text-[#163F28] mt-2">
                    {t.booking.referenceLabel}:{' '}
                    <strong className="font-mono">{confirmedReservation.referenceCode}</strong>
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-4 bg-white border border-[#E2D6C6] rounded-xl p-4 text-sm">
                <div>
                  <dt className="text-xs text-[#6B5E55]">{t.booking.fullName}</dt>
                  <dd className="font-semibold">{confirmedReservation.fullName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6B5E55]">{t.booking.roomType}</dt>
                  <dd className="font-semibold">
                    {selectedCategory
                      ? getLocalizedRoom(selectedCategory, lang).name
                      : confirmedReservation.roomCategoryName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6B5E55]">{t.booking.checkIn}</dt>
                  <dd className="font-semibold tabular-nums">{confirmedReservation.checkIn}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6B5E55]">{t.booking.checkOut}</dt>
                  <dd className="font-semibold tabular-nums">
                    {confirmedReservation.checkOut} · {confirmedReservation.nights}{' '}
                    {confirmedReservation.nights === 1 ? t.booking.nightSingular : t.booking.nightsPlural}
                  </dd>
                </div>
                <div className="col-span-2 pt-2 border-t border-[#EFE7DB] flex items-center justify-between">
                  <dt className="text-xs font-semibold text-[#6B5E55]">{t.booking.estimatedTotal}</dt>
                  <dd className="font-display text-2xl font-semibold text-[#9E3B24] tabular-nums">
                    {formatETB(confirmedReservation.estimatedTotal)}
                  </dd>
                </div>
              </dl>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 bg-[#241714] hover:bg-[#9E3B24] text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>{t.booking.callReception}</span>
                </a>
                <a
                  href={`https://wa.me/${settings.whatsappInternational}?text=${encodeURIComponent(
                    `Hello Wonderland Hotel Harar, booking ref ${confirmedReservation.referenceCode} for ${confirmedReservation.roomCategoryName} (${confirmedReservation.checkIn} to ${confirmedReservation.checkOut}, ${confirmedReservation.guests} guests). Name: ${confirmedReservation.fullName}, Phone: ${confirmedReservation.phone}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 bg-[#1E5E3A] hover:bg-[#17492D] text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{t.booking.whatsappConcierge}</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  setConfirmedReservation(null);
                  setSpecialRequests('');
                }}
                className="w-full min-h-[48px] px-4 border border-[#D4C5B0] bg-white text-sm font-semibold text-[#241714] rounded-lg"
              >
                {t.booking.newInquiry}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div
                  role="alert"
                  className="text-sm text-[#8F1D1D] bg-[#FDF2F2] border border-[#F5C2C2] rounded-lg px-4 py-3"
                >
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="modal-checkin" className="block text-xs font-semibold text-[#4A3D36] mb-1.5">
                    {t.booking.checkIn}
                  </label>
                  <input
                    id="modal-checkin"
                    type="date"
                    value={draftBooking.checkIn}
                    onChange={(e) => onDraftChange({ ...draftBooking, checkIn: e.target.value })}
                    required
                    className="w-full min-h-[48px] px-3 text-sm bg-white border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                  />
                </div>
                <div>
                  <label htmlFor="modal-checkout" className="block text-xs font-semibold text-[#4A3D36] mb-1.5">
                    {t.booking.checkOut}
                  </label>
                  <input
                    id="modal-checkout"
                    type="date"
                    value={draftBooking.checkOut}
                    onChange={(e) => onDraftChange({ ...draftBooking, checkOut: e.target.value })}
                    required
                    className="w-full min-h-[48px] px-3 text-sm bg-white border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="modal-roomtype" className="block text-xs font-semibold text-[#4A3D36] mb-1.5">
                    {t.booking.roomType}
                  </label>
                  <select
                    id="modal-roomtype"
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
                    className="w-full min-h-[48px] px-3 text-sm bg-white border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {getLocalizedRoom(cat, lang).name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="modal-guests" className="block text-xs font-semibold text-[#4A3D36] mb-1.5">
                    {t.booking.guests}
                  </label>
                  <select
                    id="modal-guests"
                    value={draftBooking.guests}
                    onChange={(e) =>
                      onDraftChange({ ...draftBooking, guests: Number(e.target.value) })
                    }
                    className="w-full min-h-[48px] px-3 text-sm bg-white border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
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

              <div>
                <span className="block text-xs font-semibold text-[#4A3D36] mb-1.5">
                  {t.booking.ratePlan}
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onDraftChange({ ...draftBooking, ratePlan: 'nonRefundable' })}
                    className={`min-h-[56px] p-3 rounded-lg border text-left transition-colors ${
                      draftBooking.ratePlan === 'nonRefundable'
                        ? 'border-[#9E3B24] bg-white ring-1 ring-[#9E3B24]'
                        : 'border-[#D4C5B0] bg-white/70'
                    }`}
                  >
                    <span className="block text-xs text-[#6B5E55]">{t.rooms.nonRefundable}</span>
                    <span className="text-sm font-semibold tabular-nums">
                      {selectedCategory ? formatETB(selectedCategory.nonRefundablePrice) : '—'}{' '}
                      {t.rooms.perNight}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDraftChange({ ...draftBooking, ratePlan: 'freeCancellation' })}
                    className={`min-h-[56px] p-3 rounded-lg border text-left transition-colors ${
                      draftBooking.ratePlan === 'freeCancellation'
                        ? 'border-[#C59B43] bg-white ring-1 ring-[#C59B43]'
                        : 'border-[#D4C5B0] bg-white/70'
                    }`}
                  >
                    <span className="block text-xs text-[#8C6420]">{t.rooms.freeCancellation}</span>
                    <span className="text-sm font-semibold tabular-nums">
                      {selectedCategory ? formatETB(selectedCategory.freeCancellationPrice) : '—'}{' '}
                      {t.rooms.perNight}
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="modal-fullname" className="block text-xs font-semibold text-[#4A3D36] mb-1.5">
                    {t.booking.fullName}
                  </label>
                  <input
                    id="modal-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="Abebe Tadesse"
                    className="w-full min-h-[48px] px-3 text-sm bg-white border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                  />
                </div>
                <div>
                  <label htmlFor="modal-phone" className="block text-xs font-semibold text-[#4A3D36] mb-1.5">
                    {t.booking.phone}
                  </label>
                  <input
                    id="modal-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    placeholder="+251 9X XXX XXXX"
                    className="w-full min-h-[48px] px-3 text-sm bg-white border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="modal-email" className="block text-xs font-semibold text-[#4A3D36] mb-1.5">
                  {t.booking.email}
                </label>
                <input
                  id="modal-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="w-full min-h-[48px] px-3 text-sm bg-white border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                />
              </div>

              <div>
                <label htmlFor="modal-requests" className="block text-xs font-semibold text-[#4A3D36] mb-1.5">
                  {t.booking.specialRequests}
                </label>
                <textarea
                  id="modal-requests"
                  rows={2}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder={t.booking.specialRequestsPlaceholder}
                  className="w-full p-3 text-sm bg-white border border-[#D4C5B0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E3B24]"
                />
              </div>

              <div className="bg-[#241714] text-[#FAF6F0] rounded-xl px-4 py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#DED2C1]">
                    {t.booking.estimatedTotal} ·{' '}
                    <span className="tabular-nums">
                      {quote.valid
                        ? `${quote.nights} ${quote.nights === 1 ? t.booking.nightSingular : t.booking.nightsPlural}`
                        : `0 ${t.booking.nightsPlural}`}
                    </span>
                  </p>
                  <p className="text-[11px] text-[#E8C97F]">{t.rooms.breakfastIncluded}</p>
                </div>
                <p className="font-display text-2xl font-semibold text-white tabular-nums">
                  {quote.valid ? formatETB(quote.estimatedTotal) : '—'}
                </p>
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
      </div>
    </div>
  );
}
