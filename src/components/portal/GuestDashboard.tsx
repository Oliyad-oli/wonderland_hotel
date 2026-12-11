import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CalendarCheck, MessageSquarePlus, UserCheck, XCircle } from 'lucide-react';
import type {
  PaymentTransaction,
  PublicUser,
  Reservation,
  RoomCategory,
} from '../../types/hotel.ts';
import {
  calculateBalanceDue,
  canGuestRequestCancellation,
  formatETB,
} from '../../utils/bookingMath.ts';

interface GuestDashboardProps {
  token: string;
  user: PublicUser;
  categories: RoomCategory[];
  onUserUpdated: (user: PublicUser) => void;
  onGoToBooking: () => void;
  onReviewSubmitted: () => void;
}

export function GuestDashboard({
  token,
  user,
  categories,
  onUserUpdated,
  onGoToBooking,
  onReviewSubmitted,
}: GuestDashboardProps) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  // Profile form
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [savingProfile, setSavingProfile] = useState(false);

  // Review form
  const [reviewRoom, setReviewRoom] = useState(categories[0]?.name || 'Standard Double Room');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchGuestData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/guest/reservations', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setReservations(data.reservations || []);
        setTransactions(data.transactions || []);
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchGuestData();
  }, [fetchGuestData]);

  const handleCancelRequest = async (id: string) => {
    setNotice(null);
    const res = await fetch(`/api/guest/reservations/${id}/cancel-request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ reason: 'Requested via Guest Portal' }),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(`Cancellation request submitted for ${data.reservation.referenceCode}.`);
      await fetchGuestData();
    } else {
      setNotice(data.error || 'Could not request cancellation.');
    }
  };

  const handleUpdateProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setNotice(null);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ fullName, phone }),
      });
      const data = await res.json();
      if (res.ok) {
        onUserUpdated(data.user);
        setNotice('Profile details updated.');
      } else {
        setNotice(data.error || 'Could not update profile.');
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    setNotice(null);
    try {
      const res = await fetch('/api/guest/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating: reviewRating,
          roomCategoryName: reviewRoom,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setReviewComment('');
        setNotice('Thank you! Your guest review is now published.');
        onReviewSubmitted();
      } else {
        setNotice(data.error || 'Could not submit review.');
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#231712]">
            Welcome, {user.fullName}
          </h1>
          <p className="text-sm text-[#5C4E44]">
            Manage your Wonderland Hotel reservations, receipts, profile, and stay reviews.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToBooking}
          className="px-4 py-2.5 bg-[#A84A28] hover:bg-[#8E3C1F] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
        >
          + Make a New Reservation
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="text-sm bg-[#FAF3EB] border border-[#D8B498] text-[#231712] rounded-md px-4 py-3"
        >
          {notice}
        </div>
      )}

      {/* Reservations List */}
      <section className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <CalendarCheck className="w-5 h-5 text-[#A84A28]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#231712]">
            Your Reservation History
          </h2>
        </div>

        {loading ? (
          <p className="text-sm text-[#6B5E55]">Loading your reservations...</p>
        ) : reservations.length === 0 ? (
          <div className="p-6 bg-[#FAF7F2] border border-[#E5DAC9] rounded-lg text-center space-y-3">
            <p className="text-sm text-[#5C4E44]">
              You have no reservations linked to {user.email} yet.
            </p>
            <button
              type="button"
              onClick={onGoToBooking}
              className="px-4 py-2 bg-[#231712] text-white text-xs font-semibold rounded-md"
            >
              Reserve Your Stay
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E5DAC9] text-xs text-[#6B5E55] uppercase">
                  <th className="py-2.5 pr-4">Reference</th>
                  <th className="py-2.5 pr-4">Room</th>
                  <th className="py-2.5 pr-4">Dates</th>
                  <th className="py-2.5 pr-4">Total</th>
                  <th className="py-2.5 pr-4">Balance</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7DB]">
                {reservations.map((res) => {
                  const balance = calculateBalanceDue(res.estimatedTotal, res.amountPaid);
                  return (
                    <tr key={res.id}>
                      <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#231712]">
                        {res.referenceCode}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-[#231712]">{res.roomCategoryName}</p>
                        {res.assignedRoomNumber && (
                          <p className="text-xs text-[#6B5E55]">Room #{res.assignedRoomNumber}</p>
                        )}
                      </td>
                      <td className="py-3 pr-4 tabular-nums text-xs text-[#4F433B]">
                        {res.checkIn} → {res.checkOut} ({res.nights}n)
                      </td>
                      <td className="py-3 pr-4 tabular-nums font-medium">
                        {formatETB(res.estimatedTotal)}
                      </td>
                      <td className="py-3 pr-4 tabular-nums text-xs">
                        {balance === 0 ? 'Settled' : `${formatETB(balance)} due`}
                      </td>
                      <td className="py-3 pr-4 text-xs font-semibold capitalize">
                        {res.status.replace('_', ' ')}
                      </td>
                      <td className="py-3">
                        {canGuestRequestCancellation(res.status) && (
                          <button
                            type="button"
                            onClick={() => handleCancelRequest(res.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#9C2B2B] hover:underline"
                          >
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Request Cancellation</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Payment Receipts */}
      {transactions.length > 0 && (
        <section className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#231712]">
            Payment Confirmations & Receipts
          </h2>
          <div className="divide-y divide-[#EFE7DB] text-sm">
            {transactions.map((txn) => (
              <div key={txn.id} className="py-2.5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#231712]">
                    {txn.receiptNumber} · Ref {txn.referenceCode}
                  </p>
                  <p className="text-xs text-[#6B5E55]">{txn.notes}</p>
                </div>
                <p className="font-semibold tabular-nums text-[#1F5E3B]">
                  {formatETB(txn.amount)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Profile Update & Submit Review */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleUpdateProfile}
          className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#A84A28]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-[#231712]">Update Profile</h2>
          </div>

          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-[#4F433B] mb-1">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full h-10 px-3 text-sm border border-[#D4C5B0] rounded-md"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-xs font-semibold text-[#4F433B] mb-1">
              Phone Number
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full h-10 px-3 text-sm border border-[#D4C5B0] rounded-md"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-4 py-2 bg-[#231712] hover:bg-[#A84A28] text-white text-xs font-semibold rounded-md transition-colors"
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        <form
          onSubmit={handleReviewSubmit}
          className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="w-5 h-5 text-[#A84A28]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-[#231712]">
              Share Your Stay Review
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rev-room" className="block text-xs font-semibold text-[#4F433B] mb-1">
                Room Stayed In
              </label>
              <select
                id="rev-room"
                value={reviewRoom}
                onChange={(e) => setReviewRoom(e.target.value)}
                className="w-full h-10 px-2.5 text-sm border border-[#D4C5B0] rounded-md bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="rev-rating"
                className="block text-xs font-semibold text-[#4F433B] mb-1"
              >
                Rating
              </label>
              <select
                id="rev-rating"
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="w-full h-10 px-2.5 text-sm border border-[#D4C5B0] rounded-md bg-white"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} / 5 Stars
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="rev-comment" className="block text-xs font-semibold text-[#4F433B] mb-1">
              Review Comment
            </label>
            <textarea
              id="rev-comment"
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              required
              minLength={8}
              placeholder="Share your experience at Wonderland Hotel Harar..."
              className="w-full p-2.5 text-sm border border-[#D4C5B0] rounded-md"
            />
          </div>

          <button
            type="submit"
            disabled={submittingReview}
            className="px-4 py-2 bg-[#A84A28] hover:bg-[#8E3C1F] text-white text-xs font-semibold rounded-md transition-colors"
          >
            {submittingReview ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      </div>
    </div>
  );
}
