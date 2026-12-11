import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CreditCard, Download, Printer, Receipt, X } from 'lucide-react';
import type { PaymentMethod, PaymentTransaction, Reservation } from '../../types/hotel.ts';
import { calculateBalanceDue, formatETB } from '../../utils/bookingMath.ts';

interface CashierDashboardProps {
  token: string;
}

interface CashierSummary {
  todayRevenue: number;
  totalCollected: number;
  totalOutstanding: number;
  completedCount: number;
}

export function CashierDashboard({ token }: CashierDashboardProps) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [summary, setSummary] = useState<CashierSummary>({
    todayRevenue: 0,
    totalCollected: 0,
    totalOutstanding: 0,
    completedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  // Payment processing state
  const [activeBill, setActiveBill] = useState<Reservation | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('cash');
  const [payNotes, setPayNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  // Printable Receipt / Invoice Modal
  const [receiptTxn, setReceiptTxn] = useState<PaymentTransaction | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/cashier/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setReservations(data.reservations || []);
        setTransactions(data.transactions || []);
        setSummary(data.summary);
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openPaymentForm = (res: Reservation) => {
    const balance = calculateBalanceDue(res.estimatedTotal, res.amountPaid);
    setActiveBill(res);
    setPayAmount(String(balance > 0 ? balance : res.estimatedTotal));
    setPayMethod('cash');
    setPayNotes('');
  };

  const handleProcessPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeBill) return;
    setProcessing(true);
    setNotice(null);
    try {
      const res = await fetch('/api/cashier/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reservationId: activeBill.id,
          amount: Number(payAmount),
          method: payMethod,
          notes: payNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || 'Payment failed.');
        return;
      }
      setNotice(
        `Recorded ${formatETB(data.transaction.amount)} (${data.transaction.receiptNumber}) for ${activeBill.referenceCode}.`
      );
      setActiveBill(null);
      setReceiptTxn(data.transaction);
      await loadData();
    } finally {
      setProcessing(false);
    }
  };

  const handleVoid = async (txnId: string) => {
    setNotice(null);
    const res = await fetch(`/api/cashier/transactions/${txnId}/void`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(`Voided transaction ${data.transaction.receiptNumber}.`);
      await loadData();
    } else {
      setNotice(data.error || 'Could not void transaction.');
    }
  };

  const handleDownloadDailyReport = () => {
    const headers = ['Receipt', 'Invoice', 'Reference', 'Guest', 'Amount ETB', 'Method', 'Status', 'Date'];
    const rows = transactions.map((t) => [
      t.receiptNumber,
      t.invoiceNumber,
      t.referenceCode,
      `"${t.guestName.replace(/"/g, '""')}"`,
      String(t.amount),
      t.method,
      t.status,
      t.createdAt,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wonderland-cashier-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredReservations = reservations.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.referenceCode.toLowerCase().includes(q) ||
      r.fullName.toLowerCase().includes(q) ||
      r.roomCategoryName.toLowerCase().includes(q)
    );
  });

  const receiptReservation = receiptTxn
    ? reservations.find((r) => r.id === receiptTxn.reservationId)
    : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#231712]">
            Cashier Billing & Receipts Desk
          </h1>
          <p className="text-sm text-[#5C4E44]">
            Process guest payments, generate official receipts & invoices, and export daily reports.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadDailyReport}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#231712] hover:bg-[#A84A28] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Export Financial CSV</span>
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="text-sm bg-[#ECF7F0] border border-[#BFE2CC] text-[#163F28] rounded-md px-4 py-3"
        >
          {notice}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2D6C5] rounded-lg p-5">
          <p className="text-xs text-[#6B5E55]">Today’s Revenue</p>
          <p className="text-2xl font-semibold text-[#231712] tabular-nums mt-1">
            {formatETB(summary.todayRevenue)}
          </p>
        </div>
        <div className="bg-white border border-[#E2D6C5] rounded-lg p-5">
          <p className="text-xs text-[#6B5E55]">Total Collected</p>
          <p className="text-2xl font-semibold text-[#1F5E3B] tabular-nums mt-1">
            {formatETB(summary.totalCollected)}
          </p>
        </div>
        <div className="bg-white border border-[#E2D6C5] rounded-lg p-5">
          <p className="text-xs text-[#6B5E55]">Outstanding Guest Balances</p>
          <p className="text-2xl font-semibold text-[#A84A28] tabular-nums mt-1">
            {formatETB(summary.totalOutstanding)}
          </p>
        </div>
        <div className="bg-white border border-[#E2D6C5] rounded-lg p-5">
          <p className="text-xs text-[#6B5E55]">Completed Receipts</p>
          <p className="text-2xl font-semibold text-[#231712] tabular-nums mt-1">
            {summary.completedCount}
          </p>
        </div>
      </div>

      {/* Customer Bills / Reservations */}
      <section className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-[#231712]">
            Guest Bills & Reservation Folios
          </h2>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference or guest..."
            aria-label="Search reservations"
            className="h-9 px-3 text-xs border border-[#D4C5B0] rounded-md w-full sm:w-64"
          />
        </div>

        {loading ? (
          <p className="text-sm text-[#6B5E55]">Loading folios...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E5DAC9] text-xs text-[#6B5E55] uppercase">
                  <th className="py-2.5 pr-4">Reference</th>
                  <th className="py-2.5 pr-4">Guest</th>
                  <th className="py-2.5 pr-4">Stay</th>
                  <th className="py-2.5 pr-4 text-right">Total</th>
                  <th className="py-2.5 pr-4 text-right">Paid</th>
                  <th className="py-2.5 pr-4 text-right">Balance</th>
                  <th className="py-2.5 pr-4">Payment</th>
                  <th className="py-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7DB]">
                {filteredReservations.map((res) => {
                  const balance = calculateBalanceDue(res.estimatedTotal, res.amountPaid);
                  return (
                    <tr key={res.id}>
                      <td className="py-3 pr-4 font-mono text-xs font-semibold">
                        {res.referenceCode}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-[#231712]">{res.fullName}</p>
                        <p className="text-xs text-[#6B5E55]">{res.roomCategoryName}</p>
                      </td>
                      <td className="py-3 pr-4 text-xs tabular-nums text-[#4F433B]">
                        {res.checkIn} ({res.nights}n)
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums">
                        {formatETB(res.estimatedTotal)}
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums text-[#1F5E3B]">
                        {formatETB(res.amountPaid)}
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums font-semibold">
                        {formatETB(balance)}
                      </td>
                      <td className="py-3 pr-4 text-xs font-semibold capitalize">
                        {res.paymentStatus}
                      </td>
                      <td className="py-3">
                        {res.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => openPaymentForm(res)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#A84A28] hover:bg-[#8E3C1F] text-white text-xs font-semibold rounded transition-colors whitespace-nowrap"
                          >
                            <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Record Payment</span>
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

      {/* Transactions Ledger */}
      <section className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#231712]">
          Transaction History & Receipts
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E5DAC9] text-xs text-[#6B5E55] uppercase">
                <th className="py-2.5 pr-4">Receipt / Invoice</th>
                <th className="py-2.5 pr-4">Guest & Ref</th>
                <th className="py-2.5 pr-4">Method</th>
                <th className="py-2.5 pr-4 text-right">Amount</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DB]">
              {transactions.map((txn) => (
                <tr key={txn.id}>
                  <td className="py-3 pr-4 font-mono text-xs">
                    <p className="font-semibold text-[#231712]">{txn.receiptNumber}</p>
                    <p className="text-[#6B5E55]">{txn.invoiceNumber}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-[#231712]">{txn.guestName}</p>
                    <p className="text-xs text-[#6B5E55] font-mono">{txn.referenceCode}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs capitalize">
                    {txn.method.replace('_', ' ')}
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums font-semibold">
                    {formatETB(txn.amount)}
                  </td>
                  <td className="py-3 pr-4 text-xs font-semibold capitalize">{txn.status}</td>
                  <td className="py-3 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setReceiptTxn(txn)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#231712] hover:text-[#A84A28]"
                    >
                      <Receipt className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Invoice / Receipt</span>
                    </button>
                    {txn.status === 'completed' && (
                      <button
                        type="button"
                        onClick={() => handleVoid(txn.id)}
                        className="text-xs text-[#9C2B2B] hover:underline"
                      >
                        Void
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Process Payment Modal */}
      {activeBill && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Process Guest Payment"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleProcessPayment}
            className="w-full max-w-md bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold text-[#231712]">
                Process Payment · {activeBill.referenceCode}
              </h3>
              <button
                type="button"
                onClick={() => setActiveBill(null)}
                aria-label="Close payment modal"
                className="p-1 text-[#6B5E55] hover:text-[#231712]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-[#FAF7F2] border border-[#E2D6C5] rounded-md text-xs space-y-1">
              <p className="font-semibold text-[#231712]">{activeBill.fullName}</p>
              <p className="text-[#5C4E44]">
                Total: {formatETB(activeBill.estimatedTotal)} · Paid:{' '}
                {formatETB(activeBill.amountPaid)} · Due:{' '}
                {formatETB(calculateBalanceDue(activeBill.estimatedTotal, activeBill.amountPaid))}
              </p>
            </div>

            <div>
              <label htmlFor="pay-amount" className="block text-xs font-semibold text-[#4F433B] mb-1">
                Payment Amount (ETB)
              </label>
              <input
                id="pay-amount"
                type="number"
                min="1"
                step="1"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                required
                className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="pay-method" className="block text-xs font-semibold text-[#4F433B] mb-1">
                Payment Method
              </label>
              <select
                id="pay-method"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md bg-white"
              >
                <option value="cash">Cash (ETB)</option>
                <option value="telebirr">Telebirr</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="card">POS Card</option>
              </select>
            </div>

            <div>
              <label htmlFor="pay-notes" className="block text-xs font-semibold text-[#4F433B] mb-1">
                Receipt Notes
              </label>
              <input
                id="pay-notes"
                type="text"
                value={payNotes}
                onChange={(e) => setPayNotes(e.target.value)}
                placeholder="e.g. Check-in settlement or room deposit"
                className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveBill(null)}
                className="px-4 py-2 text-xs font-semibold border border-[#D4C5B0] rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={processing}
                className="px-5 py-2 text-xs font-semibold bg-[#A84A28] hover:bg-[#8E3C1F] text-white rounded-md"
              >
                {processing ? 'Processing...' : 'Confirm & Issue Receipt'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Official Receipt & Invoice Modal */}
      {receiptTxn && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Official Hotel Receipt and Invoice"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-white border border-[#D4C5B0] rounded-xl p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#E5DAC9] pb-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#231712]">
                  Wonderland Hotel – Harar
                </h3>
                <p className="text-xs text-[#6B5E55]">
                  Amir Mahfuz St / Charleville Ave · Tel: +251 98 566 4545
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptTxn(null)}
                aria-label="Close receipt"
                className="no-print p-1 text-[#6B5E55] hover:text-[#231712]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-[#6B5E55]">Receipt Number</p>
                <p className="font-mono font-semibold text-[#231712]">{receiptTxn.receiptNumber}</p>
              </div>
              <div>
                <p className="text-[#6B5E55]">Invoice Number</p>
                <p className="font-mono font-semibold text-[#231712]">{receiptTxn.invoiceNumber}</p>
              </div>
              <div>
                <p className="text-[#6B5E55]">Guest Name</p>
                <p className="font-semibold text-[#231712]">{receiptTxn.guestName}</p>
              </div>
              <div>
                <p className="text-[#6B5E55]">Booking Reference</p>
                <p className="font-mono font-semibold text-[#231712]">{receiptTxn.referenceCode}</p>
              </div>
            </div>

            {receiptReservation && (
              <div className="bg-[#FAF7F2] border border-[#E5DAC9] rounded-md p-4 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span>
                    {receiptReservation.roomCategoryName} ({receiptReservation.nights} nights @{' '}
                    {formatETB(receiptReservation.nightlyRate)})
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatETB(receiptReservation.estimatedTotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#1F5E3B]">
                  <span>Payment Received ({receiptTxn.method.replace('_', ' ')})</span>
                  <span className="font-semibold tabular-nums">{formatETB(receiptTxn.amount)}</span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-[#E2D6C5] font-semibold">
                  <span>Remaining Folio Balance</span>
                  <span className="tabular-nums">
                    {formatETB(
                      calculateBalanceDue(
                        receiptReservation.estimatedTotal,
                        receiptReservation.amountPaid
                      )
                    )}
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-[#6B5E55]">
              <span>Issued by: {receiptTxn.cashierName}</span>
              <span>{new Date(receiptTxn.createdAt).toLocaleString()}</span>
            </div>

            <div className="no-print flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#231712] text-white text-xs font-semibold rounded-md"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Print Receipt / Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
