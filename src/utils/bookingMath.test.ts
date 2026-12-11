import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBalanceDue,
  calculateNights,
  canGuestRequestCancellation,
  computeBookingQuote,
  formatETB,
} from './bookingMath.ts';

const sampleSuite = {
  id: 'cat-suite',
  name: 'Harari Suite',
  maxGuests: 4,
  nonRefundablePrice: 5000,
  freeCancellationPrice: 5500,
};

test('calculateNights computes exact night count and rejects inverted ranges', () => {
  assert.equal(calculateNights('2026-12-20', '2026-12-23'), 3);
  assert.equal(calculateNights('2026-12-20', '2026-12-20'), 0);
  assert.equal(calculateNights('2026-12-23', '2026-12-20'), -3);
  assert.equal(calculateNights('invalid', '2026-12-23'), 0);
});

test('computeBookingQuote calculates non-refundable and free-cancellation totals accurately', () => {
  const nonRef = computeBookingQuote({
    checkIn: '2026-12-20',
    checkOut: '2026-12-23',
    guests: 2,
    ratePlan: 'nonRefundable',
    category: sampleSuite,
  });
  assert.equal(nonRef.valid, true);
  assert.equal(nonRef.nights, 3);
  assert.equal(nonRef.nightlyRate, 5000);
  assert.equal(nonRef.estimatedTotal, 15000);

  const freeCancel = computeBookingQuote({
    checkIn: '2026-12-20',
    checkOut: '2026-12-22',
    guests: 4,
    ratePlan: 'freeCancellation',
    category: sampleSuite,
  });
  assert.equal(freeCancel.valid, true);
  assert.equal(freeCancel.nights, 2);
  assert.equal(freeCancel.estimatedTotal, 11000);
});

test('computeBookingQuote enforces occupancy and date constraints', () => {
  const overCapacity = computeBookingQuote({
    checkIn: '2026-12-20',
    checkOut: '2026-12-22',
    guests: 5,
    ratePlan: 'freeCancellation',
    category: sampleSuite,
  });
  assert.equal(overCapacity.valid, false);

  const sameDay = computeBookingQuote({
    checkIn: '2026-12-20',
    checkOut: '2026-12-20',
    guests: 2,
    ratePlan: 'nonRefundable',
    category: sampleSuite,
  });
  assert.equal(sameDay.valid, false);
});

test('formatETB and balance helpers behave deterministically', () => {
  assert.equal(formatETB(5500), '5,500 ETB');
  assert.equal(calculateBalanceDue(16500, 3200), 13300);
  assert.equal(calculateBalanceDue(5000, 7000), 0);
  assert.equal(canGuestRequestCancellation('confirmed'), true);
  assert.equal(canGuestRequestCancellation('checked_out'), false);
});
