import { ArrowLeft, LogOut, ShieldCheck } from 'lucide-react';
import type { BootstrapStatus, PublicUser, RoomCategory } from '../../types/hotel.ts';
import { AdminDashboard } from './AdminDashboard.tsx';
import { CashierDashboard } from './CashierDashboard.tsx';
import { GuestDashboard } from './GuestDashboard.tsx';
import { ManagerDashboard } from './ManagerDashboard.tsx';
import { PortalAuthView } from './PortalAuthView.tsx';

interface PortalShellProps {
  token: string | null;
  user: PublicUser | null;
  bootstrapStatus: BootstrapStatus;
  categories: RoomCategory[];
  onAuthenticated: (token: string, user: PublicUser) => void;
  onUserUpdated: (user: PublicUser) => void;
  onLogout: () => void;
  onBackToSite: () => void;
  onGoToBooking: () => void;
  onPublicDataChanged: () => void;
}

export function PortalShell({
  token,
  user,
  bootstrapStatus,
  categories,
  onAuthenticated,
  onUserUpdated,
  onLogout,
  onBackToSite,
  onGoToBooking,
  onPublicDataChanged,
}: PortalShellProps) {
  if (!token || !user) {
    return (
      <PortalAuthView
        bootstrapStatus={bootstrapStatus}
        onAuthenticated={onAuthenticated}
        onBootstrapCompleted={onPublicDataChanged}
        onBackToSite={onBackToSite}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F2ED] text-[#231712] flex flex-col">
      {/* Visually Distinct Private Operations Top Bar */}
      <header className="no-print bg-[#1A110D] text-[#FAF7F2] px-4 sm:px-8 py-3.5 border-b border-[#C99E4C]/25 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-[#C99E4C] shrink-0" aria-hidden="true" />
          <div>
            <p className="font-display text-lg font-semibold leading-none">
              Wonderland Hotel Portal
            </p>
            <p className="text-[11px] text-[#D4C6B5] mt-0.5 capitalize">
              {user.role} Workspace · {user.fullName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#E7C88B] border border-[#C99E4C]/30 hover:bg-white/10 rounded-md transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Public Hotel Website</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#A84A28] hover:bg-[#8E3C1F] text-white rounded-md transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {user.role === 'guest' && (
          <GuestDashboard
            token={token}
            user={user}
            categories={categories}
            onUserUpdated={onUserUpdated}
            onGoToBooking={onGoToBooking}
            onReviewSubmitted={onPublicDataChanged}
          />
        )}
        {user.role === 'cashier' && <CashierDashboard token={token} />}
        {user.role === 'manager' && <ManagerDashboard token={token} />}
        {user.role === 'admin' && (
          <AdminDashboard token={token} onPublicDataChanged={onPublicDataChanged} />
        )}
      </main>
    </div>
  );
}
