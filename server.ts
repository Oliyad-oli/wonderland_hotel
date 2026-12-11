import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  hasRoleAccess,
  hashPassword,
  safeCompareSecret,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './server/authUtils.ts';
import {
  generateBookingReference,
  generateId,
  getDb,
  getEnvConfiguredRoles,
  persistDb,
  sanitizeUser,
  type StoredUser,
} from './server/store.ts';
import { computeBookingQuote } from './src/utils/bookingMath.ts';
import type {
  PaymentMethod,
  RatePlan,
  ReservationStatus,
  RoomUnit,
  UserRole,
} from './src/types/hotel.ts';

interface AuthenticatedRequest extends Request {
  authUser?: StoredUser;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d\s()-]{7,24}$/;

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim() || null;
}

function resolveUserFromToken(token: string | null): StoredUser | null {
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;
  const db = getDb();
  const user = db.users.find((u) => u.id === payload.userId && u.active);
  return user ?? null;
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const user = resolveUserFromToken(token);
  if (!user) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  req.authUser = user;
  next();
}

function requireRole(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!hasRoleAccess(req.authUser.role, roles)) {
      res.status(403).json({
        error: `Access denied. This section requires ${roles.join(' or ')} permissions.`,
      });
      return;
    }
    next();
  };
}

function getEnvPasscodeForRole(role: UserRole): string | null {
  if (role === 'admin') return process.env.ADMIN_PASSCODE?.trim() || null;
  if (role === 'manager') return process.env.MANAGER_PASSCODE?.trim() || null;
  if (role === 'cashier') return process.env.CASHIER_PASSCODE?.trim() || null;
  return null;
}

function isInitialStaffSetupNeeded(): boolean {
  const db = getDb();
  const envAdmin = getEnvPasscodeForRole('admin');
  if (envAdmin) return false;
  if (db.staffClaimed) return false;
  return !db.users.some((u) => u.role === 'admin');
}

function ensureEnvStaffAccount(role: 'admin' | 'manager' | 'cashier'): StoredUser {
  const db = getDb();
  const existing = db.users.find((u) => u.role === role);
  if (existing) return existing;

  const names: Record<'admin' | 'manager' | 'cashier', string> = {
    admin: 'Hotel System Administrator',
    manager: 'General Manager',
    cashier: 'Front Desk Cashier',
  };
  const emails: Record<'admin' | 'manager' | 'cashier', string> = {
    admin: 'admin@wonderlandharar.com',
    manager: 'manager@wonderlandharar.com',
    cashier: 'cashier@wonderlandharar.com',
  };
  const user: StoredUser = {
    id: `staff-${role}`,
    fullName: names[role],
    email: emails[role],
    phone: '+251 98 566 4545',
    role,
    active: true,
    department: role === 'cashier' ? 'Front Office & Billing' : 'Executive Management',
    shift: 'Day Shift',
    passwordHash: '',
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  persistDb(db);
  return user;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // --- PUBLIC DATA & RESERVATION INQUIRY ENDPOINTS ---

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'wonderland-hotel-harar' });
  });

  app.get('/api/public/bootstrap', (_req, res) => {
    const db = getDb();
    const activeCategories = db.roomCategories.filter((c) => c.active);
    const availableCounts: Record<string, number> = {};
    for (const cat of activeCategories) {
      const units = db.roomUnits.filter((u) => u.categoryId === cat.id);
      const unavailableUnits = units.filter((u) => u.status !== 'available').length;
      availableCounts[cat.id] = Math.max(0, cat.totalUnits - unavailableUnits);
    }

    res.json({
      settings: db.settings,
      roomCategories: activeCategories,
      availableCounts,
      services: db.services.filter((s) => s.active),
      reviews: db.reviews.filter((r) => r.status === 'published'),
      bootstrapStatus: {
        needsInitialStaffSetup: isInitialStaffSetupNeeded(),
        envConfiguredRoles: getEnvConfiguredRoles(),
      },
    });
  });

  app.post('/api/reservations/inquiry', (req: AuthenticatedRequest, res: Response) => {
    const body = req.body ?? {};
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const checkIn = typeof body.checkIn === 'string' ? body.checkIn.trim() : '';
    const checkOut = typeof body.checkOut === 'string' ? body.checkOut.trim() : '';
    const roomCategoryId = typeof body.roomCategoryId === 'string' ? body.roomCategoryId.trim() : '';
    const ratePlan: RatePlan =
      body.ratePlan === 'nonRefundable' ? 'nonRefundable' : 'freeCancellation';
    const guests = Number(body.guests);
    const specialRequests =
      typeof body.specialRequests === 'string' ? body.specialRequests.trim().slice(0, 600) : '';

    if (fullName.length < 2 || fullName.length > 100) {
      res.status(400).json({ error: 'Please provide your full name (2–100 characters).' });
      return;
    }
    if (!PHONE_RE.test(phone)) {
      res.status(400).json({ error: 'Please provide a valid phone number.' });
      return;
    }
    if (email && !EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const db = getDb();
    const category = db.roomCategories.find((c) => c.id === roomCategoryId && c.active);
    if (!category) {
      res.status(400).json({ error: 'Selected room category is not available.' });
      return;
    }

    const quote = computeBookingQuote({
      checkIn,
      checkOut,
      guests,
      ratePlan,
      category,
    });
    if (!quote.valid) {
      res.status(400).json({ error: quote.error });
      return;
    }

    const optionalUser = resolveUserFromToken(extractBearerToken(req));
    const now = new Date().toISOString();
    const reservation = {
      id: generateId('res'),
      referenceCode: generateBookingReference(),
      userId: optionalUser?.id,
      fullName,
      phone,
      email,
      checkIn,
      checkOut,
      nights: quote.nights,
      roomCategoryId: category.id,
      roomCategoryName: category.name,
      ratePlan,
      nightlyRate: quote.nightlyRate,
      guests,
      estimatedTotal: quote.estimatedTotal,
      amountPaid: 0,
      paymentStatus: 'unpaid' as const,
      status: 'inquiry' as const,
      specialRequests,
      createdAt: now,
      updatedAt: now,
    };

    db.reservations.unshift(reservation);
    persistDb(db);
    res.status(201).json({ reservation });
  });

  app.get('/api/reservations/lookup', (req, res) => {
    const ref = typeof req.query.ref === 'string' ? req.query.ref.trim().toUpperCase() : '';
    const contact = typeof req.query.contact === 'string' ? req.query.contact.trim().toLowerCase() : '';
    if (!ref || !contact) {
      res.status(400).json({ error: 'Reference code and email or phone are required.' });
      return;
    }

    const db = getDb();
    const normalizedContactDigits = contact.replace(/\D/g, '');
    const match = db.reservations.find((r) => {
      if (r.referenceCode.toUpperCase() !== ref) return false;
      const emailMatch = r.email.toLowerCase() === contact;
      const phoneDigits = r.phone.replace(/\D/g, '');
      const phoneMatch =
        normalizedContactDigits.length >= 6 && phoneDigits.endsWith(normalizedContactDigits.slice(-6));
      return emailMatch || phoneMatch;
    });

    if (!match) {
      res.status(404).json({ error: 'No reservation matched that reference and contact details.' });
      return;
    }

    res.json({ reservation: match });
  });

  app.post('/api/contact', (req, res) => {
    const body = req.body ?? {};
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (fullName.length < 2 || !EMAIL_RE.test(email) || message.length < 5) {
      res.status(400).json({ error: 'Please complete your name, valid email, and message.' });
      return;
    }

    const db = getDb();
    const inquiry = {
      id: generateId('inq'),
      fullName: fullName.slice(0, 100),
      email,
      phone: phone.slice(0, 30),
      subject: (subject || 'General Inquiry').slice(0, 120),
      message: message.slice(0, 1000),
      status: 'new' as const,
      createdAt: new Date().toISOString(),
    };
    db.inquiries.unshift(inquiry);
    persistDb(db);
    res.status(201).json({ ok: true, inquiryId: inquiry.id });
  });

  // --- AUTHENTICATION & BOOTSTRAP ---

  app.post('/api/auth/bootstrap-staff', (req, res) => {
    if (!isInitialStaffSetupNeeded()) {
      res.status(409).json({
        error: 'Initial staff setup has already been completed or locked by environment configuration.',
      });
      return;
    }

    const body = req.body ?? {};
    const adminName =
      typeof body.adminName === 'string' && body.adminName.trim().length >= 2
        ? body.adminName.trim()
        : 'Hotel Administrator';
    const adminEmail =
      typeof body.adminEmail === 'string' ? body.adminEmail.trim().toLowerCase() : '';
    const adminPassword = typeof body.adminPassword === 'string' ? body.adminPassword : '';

    const managerPassword =
      typeof body.managerPassword === 'string' && body.managerPassword.length >= 6
        ? body.managerPassword
        : '';
    const cashierPassword =
      typeof body.cashierPassword === 'string' && body.cashierPassword.length >= 6
        ? body.cashierPassword
        : '';

    if (!EMAIL_RE.test(adminEmail)) {
      res.status(400).json({ error: 'Please provide a valid administrator email address.' });
      return;
    }
    if (adminPassword.length < 8) {
      res.status(400).json({ error: 'Administrator password must be at least 8 characters.' });
      return;
    }

    const db = getDb();
    if (db.users.some((u) => u.email === adminEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const now = new Date().toISOString();
    const adminUser: StoredUser = {
      id: generateId('usr'),
      fullName: adminName,
      email: adminEmail,
      phone: '+251 98 566 4545',
      role: 'admin',
      active: true,
      department: 'Executive & IT Administration',
      shift: 'Day Shift',
      passwordHash: hashPassword(adminPassword),
      createdAt: now,
    };
    db.users.push(adminUser);

    if (managerPassword) {
      db.users.push({
        id: generateId('usr'),
        fullName: 'Hotel Operations Manager',
        email: 'manager@wonderlandharar.com',
        phone: '+251 98 566 4545',
        role: 'manager',
        active: true,
        department: 'Hotel Operations',
        shift: 'Day Shift',
        passwordHash: hashPassword(managerPassword),
        createdAt: now,
      });
    }

    if (cashierPassword) {
      db.users.push({
        id: generateId('usr'),
        fullName: 'Front Desk Cashier',
        email: 'cashier@wonderlandharar.com',
        phone: '+251 98 566 4545',
        role: 'cashier',
        active: true,
        department: 'Front Desk & Billing',
        shift: 'Morning / Evening',
        passwordHash: hashPassword(cashierPassword),
        createdAt: now,
      });
    }

    db.staffClaimed = true;
    persistDb(db);

    const token = signSessionToken(adminUser.id, adminUser.role);
    res.status(201).json({
      token,
      user: sanitizeUser(adminUser),
      createdStaffEmails: {
        admin: adminUser.email,
        manager: managerPassword ? 'manager@wonderlandharar.com' : null,
        cashier: cashierPassword ? 'cashier@wonderlandharar.com' : null,
      },
    });
  });

  app.post('/api/auth/register', (req, res) => {
    const body = req.body ?? {};
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (fullName.length < 2 || fullName.length > 100) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!PHONE_RE.test(phone)) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const db = getDb();
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email is already registered.' });
      return;
    }

    const newUser: StoredUser = {
      id: generateId('usr'),
      fullName,
      email,
      phone,
      role: 'guest',
      active: true,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    persistDb(db);

    const token = signSessionToken(newUser.id, 'guest');
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });

  app.post('/api/auth/login', (req, res) => {
    const body = req.body ?? {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const requestedRole = typeof body.role === 'string' ? (body.role as UserRole) : undefined;

    if (!password) {
      res.status(400).json({ error: 'Password or passcode is required.' });
      return;
    }

    // Check env-configured staff passcodes first (if configured for that role)
    if (requestedRole && (requestedRole === 'admin' || requestedRole === 'manager' || requestedRole === 'cashier')) {
      const envPass = getEnvPasscodeForRole(requestedRole);
      if (envPass && safeCompareSecret(password, envPass)) {
        const staffUser = ensureEnvStaffAccount(requestedRole);
        if (!staffUser.active) {
          res.status(403).json({ error: 'This staff account is currently suspended.' });
          return;
        }
        const token = signSessionToken(staffUser.id, staffUser.role);
        res.json({ token, user: sanitizeUser(staffUser) });
        return;
      }
    }

    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const db = getDb();
    const user = db.users.find((u) => u.email === email);
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (!user.active) {
      res.status(403).json({ error: 'This account has been deactivated by an administrator.' });
      return;
    }
    if (requestedRole && user.role !== requestedRole) {
      res.status(403).json({
        error: `This account holds ${user.role} access, not ${requestedRole} access.`,
      });
      return;
    }

    const token = signSessionToken(user.id, user.role);
    res.json({ token, user: sanitizeUser(user) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: sanitizeUser(req.authUser!) });
  });

  app.patch('/api/auth/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const body = req.body ?? {};
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';

    if (fullName.length < 2 || !PHONE_RE.test(phone)) {
      res.status(400).json({ error: 'Please provide a valid name and phone number.' });
      return;
    }

    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    user.fullName = fullName;
    user.phone = phone;
    persistDb(db);
    res.json({ user: sanitizeUser(user) });
  });

  // --- GUEST PORTAL ENDPOINTS ---

  app.get('/api/guest/reservations', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const user = req.authUser!;
    const mine = db.reservations.filter(
      (r) => r.userId === user.id || r.email.toLowerCase() === user.email.toLowerCase()
    );
    const myTransactions = db.transactions.filter((t) =>
      mine.some((r) => r.id === t.reservationId)
    );
    res.json({ reservations: mine, transactions: myTransactions });
  });

  app.post('/api/guest/reservations/:id/cancel-request', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const reservation = db.reservations.find((r) => r.id === req.params.id);
    if (!reservation) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }
    const isOwner =
      reservation.userId === req.authUser!.id ||
      reservation.email.toLowerCase() === req.authUser!.email.toLowerCase();
    if (!isOwner && req.authUser!.role !== 'admin') {
      res.status(403).json({ error: 'You can only request cancellation for your own reservations.' });
      return;
    }
    if (reservation.status === 'cancelled' || reservation.status === 'checked_out') {
      res.status(400).json({ error: 'This reservation can no longer be cancelled.' });
      return;
    }

    const reason =
      typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 300) : 'Guest requested cancellation';
    reservation.status = 'cancellation_requested';
    reservation.cancellationReason = reason;
    reservation.updatedAt = new Date().toISOString();
    persistDb(db);
    res.json({ reservation });
  });

  app.post('/api/guest/reviews', requireAuth, (req: AuthenticatedRequest, res) => {
    const rating = Number(req.body?.rating);
    const roomCategoryName =
      typeof req.body?.roomCategoryName === 'string'
        ? req.body.roomCategoryName.trim()
        : 'Hotel Stay';
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Rating must be between 1 and 5.' });
      return;
    }
    if (comment.length < 8 || comment.length > 600) {
      res.status(400).json({ error: 'Please write a review between 8 and 600 characters.' });
      return;
    }

    const db = getDb();
    const review = {
      id: generateId('rev'),
      userId: req.authUser!.id,
      guestName: req.authUser!.fullName,
      rating,
      roomCategoryName,
      comment,
      status: 'published' as const,
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(review);
    persistDb(db);
    res.status(201).json({ review });
  });

  // --- CASHIER PORTAL ENDPOINTS ---

  app.get(
    '/api/cashier/overview',
    requireAuth,
    requireRole('cashier', 'admin'),
    (_req, res) => {
      const db = getDb();
      const activeTxns = db.transactions.filter((t) => t.status === 'completed');
      const todayPrefix = new Date().toISOString().slice(0, 10);
      const todayRevenue = activeTxns
        .filter((t) => t.createdAt.startsWith(todayPrefix))
        .reduce((sum, t) => sum + t.amount, 0);
      const totalCollected = activeTxns.reduce((sum, t) => sum + t.amount, 0);
      const totalOutstanding = db.reservations
        .filter((r) => r.status !== 'cancelled')
        .reduce((sum, r) => sum + Math.max(0, r.estimatedTotal - r.amountPaid), 0);

      res.json({
        reservations: db.reservations,
        transactions: db.transactions,
        summary: {
          todayRevenue,
          totalCollected,
          totalOutstanding,
          completedCount: activeTxns.length,
        },
      });
    }
  );

  app.post(
    '/api/cashier/payments',
    requireAuth,
    requireRole('cashier', 'admin'),
    (req: AuthenticatedRequest, res) => {
      const reservationId = typeof req.body?.reservationId === 'string' ? req.body.reservationId : '';
      const amount = Number(req.body?.amount);
      const method: PaymentMethod = ['cash', 'bank_transfer', 'card', 'telebirr'].includes(
        req.body?.method
      )
        ? req.body.method
        : 'cash';
      const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 300) : '';

      if (!Number.isFinite(amount) || amount <= 0) {
        res.status(400).json({ error: 'Payment amount must be greater than 0 ETB.' });
        return;
      }

      const db = getDb();
      const reservation = db.reservations.find((r) => r.id === reservationId);
      if (!reservation) {
        res.status(404).json({ error: 'Reservation not found.' });
        return;
      }
      if (reservation.status === 'cancelled') {
        res.status(400).json({ error: 'Cannot record payment for a cancelled reservation.' });
        return;
      }

      const seq = 140 + db.transactions.length + 1;
      const year = new Date().getUTCFullYear();
      const transaction = {
        id: generateId('txn'),
        receiptNumber: `RCP-${year}-${String(seq).padStart(4, '0')}`,
        invoiceNumber: `INV-${year}-${String(seq).padStart(4, '0')}`,
        reservationId: reservation.id,
        referenceCode: reservation.referenceCode,
        guestName: reservation.fullName,
        amount: Math.round(amount),
        method,
        notes: notes || `Payment received via ${method.replace('_', ' ')}`,
        cashierId: req.authUser!.id,
        cashierName: req.authUser!.fullName,
        status: 'completed' as const,
        createdAt: new Date().toISOString(),
      };

      db.transactions.unshift(transaction);
      reservation.amountPaid += transaction.amount;
      reservation.paymentStatus =
        reservation.amountPaid >= reservation.estimatedTotal ? 'paid' : 'partial';
      if (reservation.status === 'inquiry') {
        reservation.status = 'confirmed';
      }
      reservation.updatedAt = new Date().toISOString();
      persistDb(db);

      res.status(201).json({ transaction, reservation });
    }
  );

  app.patch(
    '/api/cashier/transactions/:id/void',
    requireAuth,
    requireRole('cashier', 'admin'),
    (req, res) => {
      const db = getDb();
      const txn = db.transactions.find((t) => t.id === req.params.id);
      if (!txn) {
        res.status(404).json({ error: 'Transaction not found.' });
        return;
      }
      if (txn.status === 'voided') {
        res.status(400).json({ error: 'Transaction is already voided.' });
        return;
      }

      txn.status = 'voided';
      const reservation = db.reservations.find((r) => r.id === txn.reservationId);
      if (reservation) {
        const recalculated = db.transactions
          .filter((t) => t.reservationId === reservation.id && t.status === 'completed')
          .reduce((sum, t) => sum + t.amount, 0);
        reservation.amountPaid = recalculated;
        reservation.paymentStatus =
          recalculated === 0
            ? 'unpaid'
            : recalculated >= reservation.estimatedTotal
              ? 'paid'
              : 'partial';
        reservation.updatedAt = new Date().toISOString();
      }
      persistDb(db);
      res.json({ transaction: txn, reservation });
    }
  );

  // --- MANAGER PORTAL ENDPOINTS ---

  app.get(
    '/api/manager/analytics',
    requireAuth,
    requireRole('manager', 'admin'),
    (_req, res) => {
      const db = getDb();
      const now = Date.now();
      const activeTxns = db.transactions.filter((t) => t.status === 'completed');

      const todayStr = new Date().toISOString().slice(0, 10);
      const dailyRevenue = activeTxns
        .filter((t) => t.createdAt.startsWith(todayStr))
        .reduce((s, t) => s + t.amount, 0);
      const weeklyRevenue = activeTxns
        .filter((t) => now - new Date(t.createdAt).getTime() <= 7 * 86400000)
        .reduce((s, t) => s + t.amount, 0);
      const monthlyRevenue = activeTxns
        .filter((t) => now - new Date(t.createdAt).getTime() <= 30 * 86400000)
        .reduce((s, t) => s + t.amount, 0);

      const totalCapacity = db.roomCategories.reduce((s, c) => s + c.totalUnits, 0) || 73;
      const activeStays = db.reservations.filter(
        (r) => r.status === 'checked_in' || r.status === 'confirmed'
      ).length;
      const occupiedUnits = db.roomUnits.filter((u) => u.status === 'occupied').length;
      const effectiveOccupied = Math.max(activeStays, occupiedUnits);
      const occupancyRate = Math.min(100, Math.round((effectiveOccupied / totalCapacity) * 100));

      const revenueByCategory = db.roomCategories.map((cat) => {
        const catRes = db.reservations.filter(
          (r) => r.roomCategoryId === cat.id && r.status !== 'cancelled'
        );
        const bookedValue = catRes.reduce((s, r) => s + r.estimatedTotal, 0);
        const collectedValue = catRes.reduce((s, r) => s + r.amountPaid, 0);
        return {
          categoryId: cat.id,
          categoryName: cat.name,
          totalUnits: cat.totalUnits,
          bookingsCount: catRes.length,
          bookedValue,
          collectedValue,
        };
      });

      const staffList = db.users
        .filter((u) => u.role !== 'guest')
        .map((u) => {
          const handledTxns = activeTxns.filter((t) => t.cashierId === u.id);
          return {
            id: u.id,
            fullName: u.fullName,
            role: u.role,
            department: u.department || 'Operations',
            shift: u.shift || 'Standard',
            active: u.active,
            transactionsProcessed: handledTxns.length,
            volumeHandled: handledTxns.reduce((s, t) => s + t.amount, 0),
          };
        });

      const avgRating =
        db.reviews.length > 0
          ? Number(
              (db.reviews.reduce((s, r) => s + r.rating, 0) / db.reviews.length).toFixed(1)
            )
          : 5.0;

      res.json({
        kpis: {
          totalCapacity,
          effectiveOccupied,
          occupancyRate,
          dailyRevenue,
          weeklyRevenue,
          monthlyRevenue,
          totalReservations: db.reservations.length,
          pendingInquiries: db.reservations.filter((r) => r.status === 'inquiry').length,
          avgRating,
          reviewCount: db.reviews.length,
        },
        revenueByCategory,
        roomUnits: db.roomUnits,
        reservations: db.reservations,
        transactions: db.transactions,
        reviews: db.reviews,
        staffPerformance: staffList,
      });
    }
  );

  app.patch(
    '/api/manager/reviews/:id',
    requireAuth,
    requireRole('manager', 'admin'),
    (req, res) => {
      const status = req.body?.status === 'hidden' ? 'hidden' : 'published';
      const db = getDb();
      const rev = db.reviews.find((r) => r.id === req.params.id);
      if (!rev) {
        res.status(404).json({ error: 'Review not found.' });
        return;
      }
      rev.status = status;
      persistDb(db);
      res.json({ review: rev });
    }
  );

  // --- ADMIN PORTAL ENDPOINTS ---

  app.get('/api/admin/overview', requireAuth, requireRole('admin'), (_req, res) => {
    const db = getDb();
    res.json({
      users: db.users.map(sanitizeUser),
      roomCategories: db.roomCategories,
      roomUnits: db.roomUnits,
      services: db.services,
      reservations: db.reservations,
      transactions: db.transactions,
      inquiries: db.inquiries,
      settings: db.settings,
    });
  });

  app.post('/api/admin/users', requireAuth, requireRole('admin'), (req, res) => {
    const body = req.body ?? {};
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '+251 98 566 4545';
    const role: UserRole = ['guest', 'admin', 'cashier', 'manager'].includes(body.role)
      ? body.role
      : 'cashier';
    const password = typeof body.password === 'string' ? body.password : '';
    const department = typeof body.department === 'string' ? body.department.trim() : '';
    const shift = typeof body.shift === 'string' ? body.shift.trim() : '';

    if (fullName.length < 2 || !EMAIL_RE.test(email) || password.length < 6) {
      res.status(400).json({
        error: 'Valid full name, email, and password (min 6 characters) are required.',
      });
      return;
    }

    const db = getDb();
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'A user with this email already exists.' });
      return;
    }

    const created: StoredUser = {
      id: generateId('usr'),
      fullName,
      email,
      phone,
      role,
      active: true,
      department: department || undefined,
      shift: shift || undefined,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    db.users.push(created);
    persistDb(db);
    res.status(201).json({ user: sanitizeUser(created) });
  });

  app.patch('/api/admin/users/:id', requireAuth, requireRole('admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const body = req.body ?? {};
    if (user.id === req.authUser!.id && body.active === false) {
      res.status(400).json({ error: 'You cannot deactivate your own active admin session.' });
      return;
    }
    if (typeof body.role === 'string' && ['guest', 'admin', 'cashier', 'manager'].includes(body.role)) {
      user.role = body.role as UserRole;
    }
    if (typeof body.active === 'boolean') {
      user.active = body.active;
    }
    if (typeof body.department === 'string') {
      user.department = body.department.trim();
    }
    if (typeof body.shift === 'string') {
      user.shift = body.shift.trim();
    }
    persistDb(db);
    res.json({ user: sanitizeUser(user) });
  });

  app.patch('/api/admin/rooms/categories/:id', requireAuth, requireRole('admin'), (req, res) => {
    const db = getDb();
    const cat = db.roomCategories.find((c) => c.id === req.params.id);
    if (!cat) {
      res.status(404).json({ error: 'Room category not found.' });
      return;
    }
    const body = req.body ?? {};
    if (typeof body.name === 'string' && body.name.trim()) cat.name = body.name.trim();
    if (typeof body.description === 'string' && body.description.trim()) {
      cat.description = body.description.trim();
    }
    if (Number.isFinite(Number(body.nonRefundablePrice)) && Number(body.nonRefundablePrice) > 0) {
      cat.nonRefundablePrice = Math.round(Number(body.nonRefundablePrice));
    }
    if (Number.isFinite(Number(body.freeCancellationPrice)) && Number(body.freeCancellationPrice) > 0) {
      cat.freeCancellationPrice = Math.round(Number(body.freeCancellationPrice));
    }
    if (Number.isInteger(Number(body.maxGuests)) && Number(body.maxGuests) >= 1) {
      cat.maxGuests = Number(body.maxGuests);
    }
    if (Number.isInteger(Number(body.totalUnits)) && Number(body.totalUnits) >= 1) {
      cat.totalUnits = Number(body.totalUnits);
    }
    if (typeof body.active === 'boolean') {
      cat.active = body.active;
    }
    persistDb(db);
    res.json({ category: cat });
  });

  app.post('/api/admin/rooms/categories', requireAuth, requireRole('admin'), (req, res) => {
    const body = req.body ?? {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const nonRefundablePrice = Number(body.nonRefundablePrice);
    const freeCancellationPrice = Number(body.freeCancellationPrice);
    const maxGuests = Number(body.maxGuests);
    const totalUnits = Number(body.totalUnits);

    if (
      name.length < 3 ||
      !Number.isFinite(nonRefundablePrice) ||
      nonRefundablePrice <= 0 ||
      !Number.isFinite(freeCancellationPrice) ||
      freeCancellationPrice <= 0
    ) {
      res.status(400).json({ error: 'Valid room category name and pricing are required.' });
      return;
    }

    const db = getDb();
    const newCat = {
      id: generateId('cat'),
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name,
      nameAm: typeof body.nameAm === 'string' && body.nameAm.trim() ? body.nameAm.trim() : name,
      subtitle:
        typeof body.subtitle === 'string' && body.subtitle.trim()
          ? body.subtitle.trim()
          : 'En-suite guest room at Wonderland Hotel',
      subtitleAm: 'ምቹ የእንግዳ ማረፊያ ክፍል',
      description:
        typeof body.description === 'string' && body.description.trim()
          ? body.description.trim()
          : 'Comfortable en-suite accommodation with daily buffet breakfast and Wi-Fi.',
      descriptionAm: 'ምቹ መኝታ ክፍል ከነጻ ቁርስ እና ዋይፋይ ጋር።',
      maxGuests: Number.isInteger(maxGuests) && maxGuests >= 1 ? maxGuests : 2,
      bedConfig: typeof body.bedConfig === 'string' && body.bedConfig.trim() ? body.bedConfig.trim() : '1 Queen Bed',
      bedConfigAm: '1 ምቹ አልጋ',
      totalUnits: Number.isInteger(totalUnits) && totalUnits >= 1 ? totalUnits : 5,
      nonRefundablePrice: Math.round(nonRefundablePrice),
      freeCancellationPrice: Math.round(freeCancellationPrice),
      facilities: ['Private bathroom', 'Hot shower', 'Flat-screen TV', 'Complimentary breakfast'],
      facilitiesAm: ['የግል መታጠቢያ', 'ሙቅ ውሃ ሻወር', 'ቴሌቪዥን', 'ነጻ ቁርስ'],
      imageId: 'double-room-classic',
      secondaryImageIds: ['bathroom-glass-shower'],
      featured: false,
      active: true,
    };
    db.roomCategories.push(newCat);
    persistDb(db);
    res.status(201).json({ category: newCat });
  });

  app.patch('/api/admin/rooms/units/:id', requireAuth, requireRole('admin'), (req, res) => {
    const db = getDb();
    const unit = db.roomUnits.find((u) => u.id === req.params.id);
    if (!unit) {
      res.status(404).json({ error: 'Room unit not found.' });
      return;
    }
    const status = req.body?.status as RoomUnit['status'];
    if (!['available', 'occupied', 'cleaning', 'maintenance'].includes(status)) {
      res.status(400).json({ error: 'Invalid room unit status.' });
      return;
    }
    unit.status = status;
    persistDb(db);
    res.json({ unit });
  });

  app.patch('/api/admin/reservations/:id', requireAuth, requireRole('admin'), (req, res) => {
    const db = getDb();
    const reservation = db.reservations.find((r) => r.id === req.params.id);
    if (!reservation) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }
    const status = req.body?.status as ReservationStatus | undefined;
    if (
      status &&
      ['inquiry', 'confirmed', 'checked_in', 'checked_out', 'cancellation_requested', 'cancelled'].includes(
        status
      )
    ) {
      reservation.status = status;
    }
    if (typeof req.body?.assignedRoomNumber === 'string') {
      reservation.assignedRoomNumber = req.body.assignedRoomNumber.trim() || undefined;
    }
    reservation.updatedAt = new Date().toISOString();
    persistDb(db);
    res.json({ reservation });
  });

  app.patch('/api/admin/services/:id', requireAuth, requireRole('admin'), (req, res) => {
    const db = getDb();
    const service = db.services.find((s) => s.id === req.params.id);
    if (!service) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    if (typeof req.body?.title === 'string' && req.body.title.trim()) {
      service.title = req.body.title.trim();
    }
    if (typeof req.body?.description === 'string' && req.body.description.trim()) {
      service.description = req.body.description.trim();
    }
    if (typeof req.body?.hours === 'string' && req.body.hours.trim()) {
      service.hours = req.body.hours.trim();
    }
    if (typeof req.body?.active === 'boolean') {
      service.active = req.body.active;
    }
    persistDb(db);
    res.json({ service });
  });

  app.patch('/api/admin/settings', requireAuth, requireRole('admin'), (req, res) => {
    const db = getDb();
    const body = req.body ?? {};
    const fields: (keyof typeof db.settings)[] = [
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
    for (const key of fields) {
      if (typeof body[key] === 'string' && body[key].trim()) {
        (db.settings as unknown as Record<string, string | number>)[key] = body[key].trim();
      }
    }
    if (Number.isInteger(Number(body.totalRoomsCount)) && Number(body.totalRoomsCount) > 0) {
      db.settings.totalRoomsCount = Number(body.totalRoomsCount);
    }
    persistDb(db);
    res.json({ settings: db.settings });
  });

  app.patch('/api/admin/inquiries/:id', requireAuth, requireRole('admin'), (req, res) => {
    const db = getDb();
    const inq = db.inquiries.find((i) => i.id === req.params.id);
    if (!inq) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    inq.status = req.body?.status === 'replied' ? 'replied' : 'new';
    persistDb(db);
    res.json({ inquiry: inq });
  });

  // --- VITE / STATIC FRONTEND SERVING ---

  const distDir = path.resolve(process.cwd(), 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Wonderland Hotel Harar server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Wonderland Hotel server:', err);
  process.exit(1);
});
