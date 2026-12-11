import type { RatePlan, ReservationStatus, RoomCategory } from '../types/hotel.ts';

export interface BookingQuoteInput {
  checkIn: string;
  checkOut: string;
  guests: number;
  ratePlan: RatePlan;
  category: Pick<
    RoomCategory,
    'id' | 'name' | 'maxGuests' | 'nonRefundablePrice' | 'freeCancellationPrice'
  >;
}

export interface BookingQuoteResult {
  valid: boolean;
  error?: string;
  nights: number;
  nightlyRate: number;
  estimatedTotal: number;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseIsoDateUTC(dateStr: string): Date | null {
  if (!ISO_DATE_RE.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return null;
  }
  return date;
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = parseIsoDateUTC(checkIn);
  const end = parseIsoDateUTC(checkOut);
  if (!start || !end) return 0;
  const diffMs = end.getTime() - start.getTime();
  return Math.round(diffMs / 86400000);
}

export function computeBookingQuote(input: BookingQuoteInput): BookingQuoteResult {
  const nights = calculateNights(input.checkIn, input.checkOut);
  if (nights <= 0) {
    return {
      valid: false,
      error: 'Check-out date must be at least one night after check-in date.',
      nights: 0,
      nightlyRate: 0,
      estimatedTotal: 0,
    };
  }
  if (nights > 60) {
    return {
      valid: false,
      error: 'Online inquiries support stays up to 60 nights. Please call reception for longer stays.',
      nights,
      nightlyRate: 0,
      estimatedTotal: 0,
    };
  }
  if (!Number.isInteger(input.guests) || input.guests < 1) {
    return {
      valid: false,
      error: 'Guest count must be at least 1.',
      nights,
      nightlyRate: 0,
      estimatedTotal: 0,
    };
  }
  if (input.guests > input.category.maxGuests) {
    return {
      valid: false,
      error: `${input.category.name} accommodates up to ${input.category.maxGuests} guest(s).`,
      nights,
      nightlyRate: 0,
      estimatedTotal: 0,
    };
  }

  const nightlyRate =
    input.ratePlan === 'nonRefundable'
      ? input.category.nonRefundablePrice
      : input.category.freeCancellationPrice;

  return {
    valid: true,
    nights,
    nightlyRate,
    estimatedTotal: nights * nightlyRate,
  };
}

export function formatETB(amount: number): string {
  return `${new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount))} ETB`;
}

export function calculateBalanceDue(estimatedTotal: number, amountPaid: number): number {
  return Math.max(0, Math.round(estimatedTotal - amountPaid));
}

export function canGuestRequestCancellation(status: ReservationStatus): boolean {
  return status === 'inquiry' || status === 'confirmed';
}

export function getDefaultCheckInOut(): { checkIn: string; checkOut: string } {
  const now = new Date();
  const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  const twoDaysLater = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 3)
  );
  return {
    checkIn: tomorrow.toISOString().slice(0, 10),
    checkOut: twoDaysLater.toISOString().slice(0, 10),
  };
}
