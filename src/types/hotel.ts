export type Language = 'en' | 'am' | 'om';

export type UserRole = 'guest' | 'admin' | 'cashier' | 'manager';

export type RatePlan = 'nonRefundable' | 'freeCancellation';

export type ReservationStatus =
  | 'inquiry'
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancellation_requested'
  | 'cancelled';

export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'refunded';

export type PaymentMethod = 'cash' | 'bank_transfer' | 'card' | 'telebirr';

export interface RoomCategory {
  id: string;
  slug: string;
  name: string;
  nameAm: string;
  subtitle: string;
  subtitleAm: string;
  description: string;
  descriptionAm: string;
  maxGuests: number;
  bedConfig: string;
  bedConfigAm: string;
  totalUnits: number;
  nonRefundablePrice: number;
  freeCancellationPrice: number;
  facilities: string[];
  facilitiesAm: string[];
  imageId: string;
  secondaryImageIds: string[];
  featured?: boolean;
  active: boolean;
}

export interface RoomUnit {
  id: string;
  roomNumber: string;
  floor: number;
  categoryId: string;
  status: 'available' | 'occupied' | 'cleaning' | 'maintenance';
}

export interface HotelService {
  id: string;
  title: string;
  titleAm: string;
  category: 'dining' | 'wellness' | 'concierge' | 'transfer';
  description: string;
  descriptionAm: string;
  hours: string;
  priceNote: string;
  imageId: string;
  active: boolean;
}

export interface Reservation {
  id: string;
  referenceCode: string;
  userId?: string;
  fullName: string;
  phone: string;
  email: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomCategoryId: string;
  roomCategoryName: string;
  assignedRoomNumber?: string;
  ratePlan: RatePlan;
  nightlyRate: number;
  guests: number;
  estimatedTotal: number;
  amountPaid: number;
  paymentStatus: PaymentStatus;
  status: ReservationStatus;
  specialRequests: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentTransaction {
  id: string;
  receiptNumber: string;
  invoiceNumber: string;
  reservationId: string;
  referenceCode: string;
  guestName: string;
  amount: number;
  method: PaymentMethod;
  notes: string;
  cashierId: string;
  cashierName: string;
  status: 'completed' | 'voided';
  createdAt: string;
}

export interface GuestReview {
  id: string;
  userId?: string;
  guestName: string;
  rating: number;
  roomCategoryName: string;
  comment: string;
  status: 'published' | 'hidden';
  createdAt: string;
}

export interface ContactInquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'replied';
  createdAt: string;
}

export interface HotelContentSettings {
  hotelName: string;
  taglineEn: string;
  taglineAm: string;
  heroHeadlineEn: string;
  heroHeadlineAm: string;
  heroSubtextEn: string;
  heroSubtextAm: string;
  welcomeTextEn: string;
  welcomeTextAm: string;
  phone: string;
  whatsappInternational: string;
  addressEn: string;
  addressAm: string;
  checkInTime: string;
  checkOutTime: string;
  quietHours: string;
  totalRoomsCount: number;
  establishedYear: number;
  direDawaTransferNoteEn: string;
  direDawaTransferNoteAm: string;
  currency: string;
}

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  active: boolean;
  department?: string;
  shift?: string;
  createdAt: string;
}

export interface BootstrapStatus {
  needsInitialStaffSetup: boolean;
  envConfiguredRoles: UserRole[];
}
