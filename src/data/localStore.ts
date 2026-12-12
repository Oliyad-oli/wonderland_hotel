import seedData from '../../data/wonderland-hotel.json';
import { computeBookingQuote } from '../utils/bookingMath.ts';
import type {
  ContactInquiry,
  GuestReview,
  HotelContentSettings,
  HotelService,
  PaymentMethod,
  PaymentTransaction,
  PublicUser,
  Reservation,
  ReservationStatus,
  RoomCategory,
  RoomUnit,
  UserRole,
} from '../types/hotel.ts';

interface StoredUser extends PublicUser {
  passwordHash: string;
}

interface HotelDatabase {
  staffClaimed: boolean;
  users: StoredUser[];
  sessions: Record<string, string>;
  roomCategories: RoomCategory[];
  roomUnits: RoomUnit[];
  services: HotelService[];
  reservations: Reservation[];
  transactions: PaymentTransaction[];
  reviews: GuestReview[];
  inquiries: ContactInquiry[];
  settings: HotelContentSettings;
}

export class LocalStoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LocalStoreError';
  }
}

const STORAGE_KEY = 'wonderland_hotel_database_v1';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+()\d\s.-]{7,30}$/;

const DEMO_USERS: StoredUser[] = [
  {
    id: 'user-demo-guest',
    fullName: 'Demo Guest',
    email: 'guest@wonderlandharar.com',
    phone: '+251 91 000 0001',
    role: 'guest',
    active: true,
    passwordHash: 'guest123',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'user-demo-cashier',
    fullName: 'Front Desk Cashier',
    email: 'cashier@wonderlandharar.com',
    phone: '+251 91 000 0002',
    role: 'cashier',
    active: true,
    department: 'Front Desk & Billing',
    shift: 'Morning / Evening',
    passwordHash: 'cashier123',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'user-demo-admin',
    fullName: 'Hotel Administrator',
    email: 'admin@wonderlandharar.com',
    phone: '+251 91 000 0003',
    role: 'admin',
    active: true,
    department: 'Executive & IT Administration',
    shift: 'Day Shift',
    passwordHash: 'admin123',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

function createId(prefix: string): string {
  const suffix =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${suffix}`;
}

function createInitialDatabase(): HotelDatabase {
  const seed = seedData as unknown as Omit<HotelDatabase, 'sessions' | 'users' | 'staffClaimed'>;
  return {
    ...seed,
    staffClaimed: true,
    users: DEMO_USERS.map((user) => ({ ...user })),
    sessions: {},
  };
}

function readDatabase(): HotelDatabase {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as HotelDatabase;
      if (Array.isArray(parsed.roomCategories) && Array.isArray(parsed.users)) {
        parsed.sessions ||= {};
        return parsed;
      }
    }
  } catch {
    // A damaged or inaccessible store is replaced with a fresh seeded database.
  }

  const initial = createInitialDatabase();
  writeDatabase(initial);
  return initial;
}

function writeDatabase(db: HotelDatabase): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function sanitizeUser(user: StoredUser): PublicUser {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}

function requireUser(token: string, roles?: UserRole[]): StoredUser {
  const db = readDatabase();
  const userId = db.sessions[token];
  const user = db.users.find((candidate) => candidate.id === userId);
  if (!user) throw new LocalStoreError('Your session has expired. Please sign in again.');
  if (!user.active) throw new LocalStoreError('This account is currently inactive.');
  if (roles && !roles.includes(user.role)) {
    throw new LocalStoreError('You do not have permission to perform this action.');
  }
  return user;
}

function createSession(user: StoredUser): string {
  const db = readDatabase();
  const token = createId('session');
  db.sessions[token] = user.id;
  writeDatabase(db);
  return token;
}

function getPublicData() {
  const db = readDatabase();
  const roomCategories = db.roomCategories.filter((category) => category.active);
  const availableCounts = Object.fromEntries(
    roomCategories.map((category) => {
      const unavailable = db.roomUnits.filter(
        (unit) => unit.categoryId === category.id && unit.status !== 'available'
      ).length;
      return [category.id, Math.max(0, category.totalUnits - unavailable)];
    })
  );

  return {
    settings: db.settings,
    roomCategories,
    availableCounts,
    services: db.services.filter((service) => service.active),
    reviews: db.reviews.filter((review) => review.status === 'published'),
    bootstrapStatus: {
      needsInitialStaffSetup: false,
      envConfiguredRoles: [] as UserRole[],
    },
  };
}

function createReservation(input: {
  fullName: string;
  phone: string;
  email: string;
  checkIn: string;
  checkOut: string;
  roomCategoryId: string;
  ratePlan: 'nonRefundable' | 'freeCancellation';
  guests: number;
  specialRequests: string;
}, token?: string): Reservation {
  const db = readDatabase();
  const fullName = input.fullName.trim();
  const phone = input.phone.trim();
  const email = input.email.trim().toLowerCase();
  if (fullName.length < 2 || fullName.length > 100) {
    throw new LocalStoreError('Please provide your full name (2–100 characters).');
  }
  if (!PHONE_RE.test(phone)) throw new LocalStoreError('Please provide a valid phone number.');
  if (email && !EMAIL_RE.test(email)) {
    throw new LocalStoreError('Please provide a valid email address.');
  }

  const category = db.roomCategories.find(
    (candidate) => candidate.id === input.roomCategoryId && candidate.active
  );
  if (!category) throw new LocalStoreError('Selected room category is not available.');

  const quote = computeBookingQuote({
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    guests: input.guests,
    ratePlan: input.ratePlan,
    category,
  });
  if (!quote.valid) throw new LocalStoreError(quote.error || 'Please check your booking details.');

  const now = new Date().toISOString();
  const reservation: Reservation = {
    id: createId('res'),
    referenceCode: `WL-${Math.floor(100000 + Math.random() * 900000)}`,
    userId: token ? db.sessions[token] : undefined,
    fullName,
    phone,
    email,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    nights: quote.nights,
    roomCategoryId: category.id,
    roomCategoryName: category.name,
    ratePlan: input.ratePlan,
    nightlyRate: quote.nightlyRate,
    guests: input.guests,
    estimatedTotal: quote.estimatedTotal,
    amountPaid: 0,
    paymentStatus: 'unpaid',
    status: 'inquiry',
    specialRequests: input.specialRequests.trim().slice(0, 600),
    createdAt: now,
    updatedAt: now,
  };
  db.reservations.unshift(reservation);
  writeDatabase(db);
  return reservation;
}

function lookupReservation(reference: string, contact: string): Reservation {
  const db = readDatabase();
  const normalizedReference = reference.trim().toUpperCase();
  const normalizedContact = contact.trim().toLowerCase();
  const contactDigits = normalizedContact.replace(/\D/g, '');
  const match = db.reservations.find((reservation) => {
    if (reservation.referenceCode.toUpperCase() !== normalizedReference) return false;
    const emailMatches = reservation.email.toLowerCase() === normalizedContact;
    const phoneDigits = reservation.phone.replace(/\D/g, '');
    const phoneMatches =
      contactDigits.length >= 6 && phoneDigits.endsWith(contactDigits.slice(-6));
    return emailMatches || phoneMatches;
  });
  if (!match) {
    throw new LocalStoreError('No reservation matched that reference and contact details.');
  }
  return match;
}

function login(email: string, password: string, role: UserRole) {
  const db = readDatabase();
  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_RE.test(normalizedEmail)) {
    throw new LocalStoreError('Please enter a valid email address.');
  }
  const user = db.users.find((candidate) => candidate.email === normalizedEmail);
  if (!user || user.passwordHash !== password) {
    throw new LocalStoreError('Invalid email or password.');
  }
  if (!user.active) throw new LocalStoreError('This account has been deactivated.');
  if (user.role !== role) {
    throw new LocalStoreError(`This account holds ${user.role} access, not ${role} access.`);
  }
  return { token: createSession(user), user: sanitizeUser(user) };
}

function register(input: { fullName: string; phone: string; email: string; password: string }) {
  const db = readDatabase();
  const fullName = input.fullName.trim();
  const phone = input.phone.trim();
  const email = input.email.trim().toLowerCase();
  if (fullName.length < 2 || fullName.length > 100) {
    throw new LocalStoreError('Please enter your full name.');
  }
  if (!EMAIL_RE.test(email)) throw new LocalStoreError('Please enter a valid email address.');
  if (!PHONE_RE.test(phone)) throw new LocalStoreError('Please enter a valid phone number.');
  if (input.password.length < 6) {
    throw new LocalStoreError('Password must be at least 6 characters.');
  }
  if (db.users.some((user) => user.email === email)) {
    throw new LocalStoreError('An account with this email is already registered.');
  }
  const user: StoredUser = {
    id: createId('usr'),
    fullName,
    email,
    phone,
    role: 'guest',
    active: true,
    passwordHash: input.password,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDatabase(db);
  return { token: createSession(user), user: sanitizeUser(user) };
}

function updateProfile(token: string, fullName: string, phone: string): PublicUser {
  const db = readDatabase();
  const user = requireUser(token, ['guest', 'cashier', 'manager', 'admin']);
  const nextName = fullName.trim();
  const nextPhone = phone.trim();
  if (nextName.length < 2 || !PHONE_RE.test(nextPhone)) {
    throw new LocalStoreError('Please provide a valid name and phone number.');
  }
  const stored = db.users.find((candidate) => candidate.id === user.id);
  if (!stored) throw new LocalStoreError('User not found.');
  stored.fullName = nextName;
  stored.phone = nextPhone;
  writeDatabase(db);
  return sanitizeUser(stored);
}

function getGuestData(token: string) {
  const user = requireUser(token, ['guest']);
  const db = readDatabase();
  const reservations = db.reservations.filter(
    (reservation) =>
      reservation.userId === user.id ||
      reservation.email.toLowerCase() === user.email.toLowerCase()
  );
  const reservationIds = new Set(reservations.map((reservation) => reservation.id));
  return {
    reservations,
    transactions: db.transactions.filter((transaction) =>
      reservationIds.has(transaction.reservationId)
    ),
  };
}

function requestCancellation(token: string, id: string): Reservation {
  const user = requireUser(token, ['guest']);
  const db = readDatabase();
  const reservation = db.reservations.find((candidate) => candidate.id === id);
  if (!reservation) throw new LocalStoreError('Reservation not found.');
  if (
    reservation.userId !== user.id &&
    reservation.email.toLowerCase() !== user.email.toLowerCase()
  ) {
    throw new LocalStoreError('You can only request cancellation for your own reservations.');
  }
  if (reservation.status === 'cancelled' || reservation.status === 'checked_out') {
    throw new LocalStoreError('This reservation can no longer be cancelled.');
  }
  reservation.status = 'cancellation_requested';
  reservation.cancellationReason = 'Requested via Guest Portal';
  reservation.updatedAt = new Date().toISOString();
  writeDatabase(db);
  return reservation;
}

function submitReview(token: string, input: {
  rating: number;
  roomCategoryName: string;
  comment: string;
}) {
  const user = requireUser(token, ['guest']);
  const db = readDatabase();
  if (input.rating < 1 || input.rating > 5 || input.comment.trim().length < 10) {
    throw new LocalStoreError('Please provide a rating and a review of at least 10 characters.');
  }
  const review: GuestReview = {
    id: createId('rev'),
    userId: user.id,
    guestName: user.fullName,
    rating: input.rating,
    roomCategoryName: input.roomCategoryName,
    comment: input.comment.trim().slice(0, 800),
    status: 'published',
    createdAt: new Date().toISOString(),
  };
  db.reviews.unshift(review);
  writeDatabase(db);
  return review;
}

function submitContact(input: {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}) {
  const db = readDatabase();
  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();
  if (fullName.length < 2 || !EMAIL_RE.test(email) || input.message.trim().length < 5) {
    throw new LocalStoreError('Please complete your name, valid email, and message.');
  }
  const inquiry: ContactInquiry = {
    id: createId('inq'),
    fullName: fullName.slice(0, 100),
    email,
    phone: input.phone.trim().slice(0, 30),
    subject: (input.subject.trim() || 'General Inquiry').slice(0, 120),
    message: input.message.trim().slice(0, 1000),
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  db.inquiries.unshift(inquiry);
  writeDatabase(db);
  return inquiry;
}

function getCashierOverview(token: string) {
  requireUser(token, ['cashier', 'admin']);
  const db = readDatabase();
  const activeTransactions = db.transactions.filter((transaction) => transaction.status === 'completed');
  const todayPrefix = new Date().toISOString().slice(0, 10);
  return {
    reservations: db.reservations,
    transactions: db.transactions,
    summary: {
      todayRevenue: activeTransactions
        .filter((transaction) => transaction.createdAt.startsWith(todayPrefix))
        .reduce((sum, transaction) => sum + transaction.amount, 0),
      totalCollected: activeTransactions.reduce((sum, transaction) => sum + transaction.amount, 0),
      totalOutstanding: db.reservations
        .filter((reservation) => reservation.status !== 'cancelled')
        .reduce(
          (sum, reservation) =>
            sum + Math.max(0, reservation.estimatedTotal - reservation.amountPaid),
          0
        ),
      completedCount: activeTransactions.length,
    },
  };
}

function recordPayment(token: string, input: {
  reservationId: string;
  amount: number;
  method: PaymentMethod;
  notes: string;
}) {
  const user = requireUser(token, ['cashier', 'admin']);
  const db = readDatabase();
  const reservation = db.reservations.find(
    (candidate) => candidate.id === input.reservationId
  );
  if (!reservation) throw new LocalStoreError('Reservation not found.');
  if (reservation.status === 'cancelled') {
    throw new LocalStoreError('Cannot record payment for a cancelled reservation.');
  }
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new LocalStoreError('Payment amount must be greater than 0 ETB.');
  }
  const sequence = 140 + db.transactions.length + 1;
  const year = new Date().getUTCFullYear();
  const transaction: PaymentTransaction = {
    id: createId('txn'),
    receiptNumber: `RCP-${year}-${String(sequence).padStart(4, '0')}`,
    invoiceNumber: `INV-${year}-${String(sequence).padStart(4, '0')}`,
    reservationId: reservation.id,
    referenceCode: reservation.referenceCode,
    guestName: reservation.fullName,
    amount: Math.round(input.amount),
    method: input.method,
    notes: input.notes.trim().slice(0, 300) || `Payment received via ${input.method.replace('_', ' ')}`,
    cashierId: user.id,
    cashierName: user.fullName,
    status: 'completed',
    createdAt: new Date().toISOString(),
  };
  db.transactions.unshift(transaction);
  reservation.amountPaid += transaction.amount;
  reservation.paymentStatus =
    reservation.amountPaid >= reservation.estimatedTotal ? 'paid' : 'partial';
  if (reservation.status === 'inquiry') reservation.status = 'confirmed';
  reservation.updatedAt = new Date().toISOString();
  writeDatabase(db);
  return { transaction, reservation };
}

function voidTransaction(token: string, id: string) {
  requireUser(token, ['cashier', 'admin']);
  const db = readDatabase();
  const transaction = db.transactions.find((candidate) => candidate.id === id);
  if (!transaction) throw new LocalStoreError('Transaction not found.');
  if (transaction.status === 'voided') {
    throw new LocalStoreError('Transaction is already voided.');
  }
  transaction.status = 'voided';
  const reservation = db.reservations.find(
    (candidate) => candidate.id === transaction.reservationId
  );
  if (reservation) {
    reservation.amountPaid = db.transactions
      .filter(
        (candidate) =>
          candidate.reservationId === reservation.id && candidate.status === 'completed'
      )
      .reduce((sum, candidate) => sum + candidate.amount, 0);
    reservation.paymentStatus =
      reservation.amountPaid === 0
        ? 'unpaid'
        : reservation.amountPaid >= reservation.estimatedTotal
          ? 'paid'
          : 'partial';
    reservation.updatedAt = new Date().toISOString();
  }
  writeDatabase(db);
  return { transaction, reservation };
}

function getManagerAnalytics(token: string) {
  requireUser(token, ['manager', 'admin']);
  const db = readDatabase();
  const now = Date.now();
  const activeTransactions = db.transactions.filter(
    (transaction) => transaction.status === 'completed'
  );
  const today = new Date().toISOString().slice(0, 10);
  const totalCapacity = db.roomCategories.reduce((sum, category) => sum + category.totalUnits, 0) || 73;
  const activeStays = db.reservations.filter(
    (reservation) =>
      reservation.status === 'checked_in' || reservation.status === 'confirmed'
  ).length;
  const occupiedUnits = db.roomUnits.filter((unit) => unit.status === 'occupied').length;
  const effectiveOccupied = Math.max(activeStays, occupiedUnits);
  return {
    kpis: {
      totalCapacity,
      effectiveOccupied,
      occupancyRate: Math.min(100, Math.round((effectiveOccupied / totalCapacity) * 100)),
      dailyRevenue: activeTransactions
        .filter((transaction) => transaction.createdAt.startsWith(today))
        .reduce((sum, transaction) => sum + transaction.amount, 0),
      weeklyRevenue: activeTransactions
        .filter((transaction) => now - new Date(transaction.createdAt).getTime() <= 7 * 86400000)
        .reduce((sum, transaction) => sum + transaction.amount, 0),
      monthlyRevenue: activeTransactions
        .filter((transaction) => now - new Date(transaction.createdAt).getTime() <= 30 * 86400000)
        .reduce((sum, transaction) => sum + transaction.amount, 0),
      totalReservations: db.reservations.length,
      pendingInquiries: db.reservations.filter(
        (reservation) => reservation.status === 'inquiry'
      ).length,
      avgRating:
        db.reviews.length > 0
          ? Number(
              (
                db.reviews.reduce((sum, review) => sum + review.rating, 0) /
                db.reviews.length
              ).toFixed(1)
            )
          : 5,
      reviewCount: db.reviews.length,
    },
    revenueByCategory: db.roomCategories.map((category) => {
      const reservations = db.reservations.filter(
        (reservation) =>
          reservation.roomCategoryId === category.id && reservation.status !== 'cancelled'
      );
      return {
        categoryId: category.id,
        categoryName: category.name,
        totalUnits: category.totalUnits,
        bookingsCount: reservations.length,
        bookedValue: reservations.reduce(
          (sum, reservation) => sum + reservation.estimatedTotal,
          0
        ),
        collectedValue: reservations.reduce(
          (sum, reservation) => sum + reservation.amountPaid,
          0
        ),
      };
    }),
    roomUnits: db.roomUnits,
    reservations: db.reservations,
    transactions: db.transactions,
    reviews: db.reviews,
    staffPerformance: db.users
      .filter((user) => user.role !== 'guest')
      .map((user) => {
        const handled = activeTransactions.filter(
          (transaction) => transaction.cashierId === user.id
        );
        return {
          id: user.id,
          fullName: user.fullName,
          role: user.role,
          department: user.department || 'Operations',
          shift: user.shift || 'Standard',
          active: user.active,
          transactionsProcessed: handled.length,
          volumeHandled: handled.reduce((sum, transaction) => sum + transaction.amount, 0),
        };
      }),
  };
}

function updateReviewStatus(token: string, id: string, status: 'published' | 'hidden') {
  requireUser(token, ['manager', 'admin']);
  const db = readDatabase();
  const review = db.reviews.find((candidate) => candidate.id === id);
  if (!review) throw new LocalStoreError('Review not found.');
  review.status = status;
  writeDatabase(db);
  return review;
}

function getAdminOverview(token: string) {
  requireUser(token, ['admin']);
  const db = readDatabase();
  return {
    users: db.users.map(sanitizeUser),
    roomCategories: db.roomCategories,
    roomUnits: db.roomUnits,
    services: db.services,
    reservations: db.reservations,
    inquiries: db.inquiries,
    settings: db.settings,
  };
}

function updateRoomCategory(
  token: string,
  id: string,
  input: Partial<RoomCategory>
): RoomCategory {
  requireUser(token, ['admin']);
  const db = readDatabase();
  const category = db.roomCategories.find((candidate) => candidate.id === id);
  if (!category) throw new LocalStoreError('Room category not found.');
  if (Number.isFinite(input.nonRefundablePrice) && input.nonRefundablePrice! > 0) {
    category.nonRefundablePrice = Math.round(input.nonRefundablePrice!);
  }
  if (Number.isFinite(input.freeCancellationPrice) && input.freeCancellationPrice! > 0) {
    category.freeCancellationPrice = Math.round(input.freeCancellationPrice!);
  }
  if (Number.isInteger(input.totalUnits) && input.totalUnits! >= 1) {
    category.totalUnits = input.totalUnits!;
  }
  writeDatabase(db);
  return category;
}

function updateRoomUnit(token: string, id: string, status: RoomUnit['status']): RoomUnit {
  requireUser(token, ['admin']);
  const db = readDatabase();
  const unit = db.roomUnits.find((candidate) => candidate.id === id);
  if (!unit) throw new LocalStoreError('Room unit not found.');
  if (!['available', 'occupied', 'cleaning', 'maintenance'].includes(status)) {
    throw new LocalStoreError('Invalid room unit status.');
  }
  unit.status = status;
  writeDatabase(db);
  return unit;
}

function updateReservation(
  token: string,
  id: string,
  status: ReservationStatus,
  assignedRoomNumber?: string
): Reservation {
  requireUser(token, ['admin']);
  const db = readDatabase();
  const reservation = db.reservations.find((candidate) => candidate.id === id);
  if (!reservation) throw new LocalStoreError('Reservation not found.');
  reservation.status = status;
  reservation.assignedRoomNumber = assignedRoomNumber?.trim() || undefined;
  reservation.updatedAt = new Date().toISOString();
  writeDatabase(db);
  return reservation;
}

function createUser(token: string, input: {
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  password: string;
  department?: string;
}) {
  requireUser(token, ['admin']);
  const db = readDatabase();
  const email = input.email.trim().toLowerCase();
  if (
    input.fullName.trim().length < 2 ||
    !EMAIL_RE.test(email) ||
    input.password.length < 6
  ) {
    throw new LocalStoreError('Valid full name, email, and password (min 6 characters) are required.');
  }
  if (db.users.some((user) => user.email === email)) {
    throw new LocalStoreError('A user with this email already exists.');
  }
  const user: StoredUser = {
    id: createId('usr'),
    fullName: input.fullName.trim(),
    email,
    phone: input.phone.trim() || '+251 98 566 4545',
    role: input.role,
    active: true,
    department: input.department?.trim() || undefined,
    passwordHash: input.password,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDatabase(db);
  return sanitizeUser(user);
}

function updateUser(token: string, id: string, input: {
  active?: boolean;
  role?: UserRole;
  department?: string;
  shift?: string;
}) {
  const admin = requireUser(token, ['admin']);
  const db = readDatabase();
  const user = db.users.find((candidate) => candidate.id === id);
  if (!user) throw new LocalStoreError('User not found.');
  if (user.id === admin.id && input.active === false) {
    throw new LocalStoreError('You cannot deactivate your own active admin session.');
  }
  if (input.role) user.role = input.role;
  if (typeof input.active === 'boolean') user.active = input.active;
  if (typeof input.department === 'string') user.department = input.department.trim();
  if (typeof input.shift === 'string') user.shift = input.shift.trim();
  writeDatabase(db);
  return sanitizeUser(user);
}

function updateService(token: string, id: string, input: Partial<HotelService>) {
  requireUser(token, ['admin']);
  const db = readDatabase();
  const service = db.services.find((candidate) => candidate.id === id);
  if (!service) throw new LocalStoreError('Service not found.');
  if (input.title?.trim()) service.title = input.title.trim();
  if (input.description?.trim()) service.description = input.description.trim();
  if (input.hours?.trim()) service.hours = input.hours.trim();
  if (typeof input.active === 'boolean') service.active = input.active;
  writeDatabase(db);
  return service;
}

function updateSettings(token: string, settings: HotelContentSettings) {
  requireUser(token, ['admin']);
  const db = readDatabase();
  const fields: Array<keyof HotelContentSettings> = [
    'heroHeadlineEn',
    'heroHeadlineAm',
    'heroSubtextEn',
    'heroSubtextAm',
    'welcomeTextEn',
    'welcomeTextAm',
    'checkInTime',
    'checkOutTime',
    'quietHours',
    'phone',
    'direDawaTransferNoteEn',
    'direDawaTransferNoteAm',
  ];
  for (const field of fields) {
    const value = settings[field];
    if (typeof value === 'string' && value.trim()) {
      (db.settings[field] as string) = value.trim();
    }
  }
  if (Number.isInteger(settings.totalRoomsCount) && settings.totalRoomsCount > 0) {
    db.settings.totalRoomsCount = settings.totalRoomsCount;
  }
  writeDatabase(db);
  return db.settings;
}

function updateInquiry(token: string, id: string, status: 'new' | 'replied') {
  requireUser(token, ['admin']);
  const db = readDatabase();
  const inquiry = db.inquiries.find((candidate) => candidate.id === id);
  if (!inquiry) throw new LocalStoreError('Inquiry not found.');
  inquiry.status = status;
  writeDatabase(db);
  return inquiry;
}

export const localStore = {
  getPublicData,
  createReservation,
  lookupReservation,
  submitContact,
  login,
  register,
  updateProfile,
  getGuestData,
  requestCancellation,
  submitReview,
  getCashierOverview,
  recordPayment,
  voidTransaction,
  getManagerAnalytics,
  updateReviewStatus,
  getAdminOverview,
  updateRoomCategory,
  updateRoomUnit,
  updateReservation,
  createUser,
  updateUser,
  updateService,
  updateSettings,
  updateInquiry,
};
