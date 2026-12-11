import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Download, Eye, EyeOff, Star } from 'lucide-react';
import type {
  GuestReview,
  PaymentTransaction,
  Reservation,
  RoomUnit,
} from '../../types/hotel.ts';
import { formatETB } from '../../utils/bookingMath.ts';

interface ManagerDashboardProps {
  token: string;
}

interface ManagerAnalyticsResponse {
  kpis: {
    totalCapacity: number;
    effectiveOccupied: number;
    occupancyRate: number;
    dailyRevenue: number;
    weeklyRevenue: number;
    monthlyRevenue: number;
    totalReservations: number;
    pendingInquiries: number;
    avgRating: number;
    reviewCount: number;
  };
  revenueByCategory: Array<{
    categoryId: string;
    categoryName: string;
    totalUnits: number;
    bookingsCount: number;
    bookedValue: number;
    collectedValue: number;
  }>;
  roomUnits: RoomUnit[];
  reservations: Reservation[];
  transactions: PaymentTransaction[];
  reviews: GuestReview[];
  staffPerformance: Array<{
    id: string;
    fullName: string;
    role: string;
    department: string;
    shift: string;
    active: boolean;
    transactionsProcessed: number;
    volumeHandled: number;
  }>;
}

export function ManagerDashboard({ token }: ManagerDashboardProps) {
  const [data, setData] = useState<ManagerAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/manager/analytics', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleToggleReview = async (review: GuestReview) => {
    const nextStatus = review.status === 'published' ? 'hidden' : 'published';
    const res = await fetch(`/api/manager/reviews/${review.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setNotice(`Review by ${review.guestName} marked as ${nextStatus}.`);
      await loadAnalytics();
    }
  };

  const handleExportSummary = () => {
    if (!data) return;
    const lines = [
      'Wonderland Hotel Harar - Management Performance Report',
      `Generated: ${new Date().toISOString()}`,
      '',
      `Occupancy Rate: ${data.kpis.occupancyRate}% (${data.kpis.effectiveOccupied} / ${data.kpis.totalCapacity} rooms)`,
      `Daily Revenue: ${formatETB(data.kpis.dailyRevenue)}`,
      `Weekly Revenue: ${formatETB(data.kpis.weeklyRevenue)}`,
      `Monthly Revenue: ${formatETB(data.kpis.monthlyRevenue)}`,
      `Total Reservations: ${data.kpis.totalReservations}`,
      `Average Guest Rating: ${data.kpis.avgRating} / 5 (${data.kpis.reviewCount} reviews)`,
      '',
      'Category Breakdown:',
      ...data.revenueByCategory.map(
        (c) =>
          `- ${c.categoryName}: ${c.bookingsCount} bookings | Booked ${formatETB(c.bookedValue)} | Collected ${formatETB(c.collectedValue)}`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wonderland-management-report-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading || !data) {
    return <p className="text-sm text-[#6B5E55]">Loading hotel performance analytics...</p>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#231712]">
            Executive Operations & Performance
          </h1>
          <p className="text-sm text-[#5C4E44]">
            Live occupancy, revenue cycles, room availability, cashier audit, and guest feedback.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportSummary}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#231712] hover:bg-[#A84A28] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Download Management Report</span>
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

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="bg-white border border-[#E2D6C5] rounded-lg p-4">
          <p className="text-xs text-[#6B5E55]">Occupancy Rate</p>
          <p className="text-2xl font-semibold text-[#231712] tabular-nums mt-1">
            {data.kpis.occupancyRate}%
          </p>
          <p className="text-[11px] text-[#6B5E55] tabular-nums">
            {data.kpis.effectiveOccupied} / {data.kpis.totalCapacity} rooms
          </p>
        </div>

        <div className="bg-white border border-[#E2D6C5] rounded-lg p-4">
          <p className="text-xs text-[#6B5E55]">Daily Revenue</p>
          <p className="text-xl font-semibold text-[#1F5E3B] tabular-nums mt-1">
            {formatETB(data.kpis.dailyRevenue)}
          </p>
        </div>

        <div className="bg-white border border-[#E2D6C5] rounded-lg p-4">
          <p className="text-xs text-[#6B5E55]">Weekly Revenue</p>
          <p className="text-xl font-semibold text-[#231712] tabular-nums mt-1">
            {formatETB(data.kpis.weeklyRevenue)}
          </p>
        </div>

        <div className="bg-white border border-[#E2D6C5] rounded-lg p-4">
          <p className="text-xs text-[#6B5E55]">Monthly Revenue</p>
          <p className="text-xl font-semibold text-[#A84A28] tabular-nums mt-1">
            {formatETB(data.kpis.monthlyRevenue)}
          </p>
        </div>

        <div className="bg-white border border-[#E2D6C5] rounded-lg p-4">
          <p className="text-xs text-[#6B5E55]">Pending Inquiries</p>
          <p className="text-2xl font-semibold text-[#231712] tabular-nums mt-1">
            {data.kpis.pendingInquiries}
          </p>
          <p className="text-[11px] text-[#6B5E55] tabular-nums">
            of {data.kpis.totalReservations} total
          </p>
        </div>

        <div className="bg-white border border-[#E2D6C5] rounded-lg p-4">
          <p className="text-xs text-[#6B5E55]">Guest Rating</p>
          <p className="text-2xl font-semibold text-[#231712] tabular-nums mt-1">
            {data.kpis.avgRating} / 5
          </p>
          <p className="text-[11px] text-[#6B5E55] tabular-nums">
            {data.kpis.reviewCount} reviews
          </p>
        </div>
      </div>

      {/* Category Revenue Performance */}
      <section className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#A84A28]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#231712]">
            Performance by Room Category
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E5DAC9] text-xs text-[#6B5E55] uppercase">
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4 text-right">Room Inventory</th>
                <th className="py-2.5 pr-4 text-right">Bookings</th>
                <th className="py-2.5 pr-4 text-right">Booked Value</th>
                <th className="py-2.5 text-right">Collected Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DB]">
              {data.revenueByCategory.map((row) => (
                <tr key={row.categoryId}>
                  <td className="py-3 pr-4 font-semibold text-[#231712]">{row.categoryName}</td>
                  <td className="py-3 pr-4 text-right tabular-nums">{row.totalUnits}</td>
                  <td className="py-3 pr-4 text-right tabular-nums">{row.bookingsCount}</td>
                  <td className="py-3 pr-4 text-right tabular-nums">
                    {formatETB(row.bookedValue)}
                  </td>
                  <td className="py-3 text-right tabular-nums font-semibold text-[#1F5E3B]">
                    {formatETB(row.collectedValue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Room Unit Status & Staff Oversight */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#231712]">
            Sample Floor Unit Availability
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {data.roomUnits.map((unit) => (
              <div
                key={unit.id}
                className="p-3 rounded-md border border-[#E5DAC9] bg-[#FAF7F2] flex items-center justify-between text-xs"
              >
                <span className="font-mono font-semibold text-[#231712]">#{unit.roomNumber}</span>
                <span
                  className={`capitalize font-semibold ${
                    unit.status === 'available'
                      ? 'text-[#1F5E3B]'
                      : unit.status === 'occupied'
                        ? 'text-[#A84A28]'
                        : 'text-[#8C6420]'
                  }`}
                >
                  {unit.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#231712]">
            Staff & Cashier Activity
          </h2>
          {data.staffPerformance.length === 0 ? (
            <p className="text-sm text-[#6B5E55]">
              Staff accounts created in Admin will appear here with shift and transaction volume.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E5DAC9] text-[#6B5E55] uppercase">
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Role / Shift</th>
                    <th className="py-2 pr-3 text-right">Txns</th>
                    <th className="py-2 text-right">Handled</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE7DB]">
                  {data.staffPerformance.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-3 font-semibold text-[#231712]">{s.fullName}</td>
                      <td className="py-2.5 pr-3 capitalize text-[#5C4E44]">
                        {s.role} · {s.shift}
                      </td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">
                        {s.transactionsProcessed}
                      </td>
                      <td className="py-2.5 text-right tabular-nums font-semibold">
                        {formatETB(s.volumeHandled)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Customer Feedback Moderation */}
      <section className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#231712]">
          Guest Feedback & Reviews
        </h2>
        <div className="divide-y divide-[#EFE7DB]">
          {data.reviews.map((rev) => (
            <div
              key={rev.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <strong className="text-[#231712]">{rev.guestName}</strong>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#6B5E55]">{rev.roomCategoryName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-0.5 text-[#B88B3A] font-semibold">
                    <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                    {rev.rating}/5
                  </span>
                </div>
                <p className="text-sm text-[#3E352F]">{rev.comment}</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggleReview(rev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#D4C5B0] rounded-md hover:border-[#231712] shrink-0"
              >
                {rev.status === 'published' ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Publish</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
