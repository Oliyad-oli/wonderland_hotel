import { useState, type FormEvent } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import type { BootstrapStatus, PublicUser, UserRole } from '../../types/hotel.ts';

interface PortalAuthViewProps {
  bootstrapStatus: BootstrapStatus;
  onAuthenticated: (token: string, user: PublicUser) => void;
  onBootstrapCompleted: () => void;
  onBackToSite: () => void;
}

const ROLE_OPTIONS: Array<{ role: UserRole; label: string; hint: string }> = [
  { role: 'guest', label: 'Guest / Customer', hint: 'View bookings, request changes, post reviews' },
  { role: 'cashier', label: 'Cashier', hint: 'Process payments, receipts & daily cash reports' },
  { role: 'manager', label: 'Manager', hint: 'Occupancy, revenue analytics & staff oversight' },
  { role: 'admin', label: 'Admin', hint: 'Full system settings, rooms, pricing & permissions' },
];

export function PortalAuthView({
  bootstrapStatus,
  onAuthenticated,
  onBootstrapCompleted,
  onBackToSite,
}: PortalAuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'setup'>(
    bootstrapStatus.needsInitialStaffSetup ? 'setup' : 'login'
  );
  const [selectedRole, setSelectedRole] = useState<UserRole>('guest');

  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Guest Register fields
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // First-run Staff Setup fields
  const [adminName, setAdminName] = useState('Hotel Administrator');
  const [adminEmail, setAdminEmail] = useState('admin@wonderlandharar.com');
  const [adminPassword, setAdminPassword] = useState('');
  const [managerPassword, setManagerPassword] = useState('');
  const [cashierPassword, setCashierPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isEnvRolePasscode =
    selectedRole !== 'guest' && bootstrapStatus.envConfiguredRoles.includes(selectedRole);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: isEnvRolePasscode ? undefined : email,
          password,
          role: selectedRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Authentication failed.');
        return;
      }
      onAuthenticated(data.token, data.user);
    } catch {
      setErrorMsg('Unable to reach hotel authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: regName,
          phone: regPhone,
          email: regEmail,
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Registration failed.');
        return;
      }
      onAuthenticated(data.token, data.user);
    } catch {
      setErrorMsg('Unable to register guest account right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleBootstrapStaff = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/bootstrap-staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminName,
          adminEmail,
          adminPassword,
          managerPassword,
          cashierPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Setup failed.');
        return;
      }
      onBootstrapCompleted();
      onAuthenticated(data.token, data.user);
    } catch {
      setErrorMsg('Network error completing initial hotel setup.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F1EC] text-[#231712] flex flex-col">
      <header className="bg-[#1A110D] text-[#FAF7F2] px-6 py-4 flex items-center justify-between border-b border-[#C99E4C]/25">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-[#C99E4C]" aria-hidden="true" />
          <span className="font-display text-xl font-semibold">
            Wonderland Hotel Operations & Guest Portal
          </span>
        </div>
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E7C88B] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Hotel Website</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-2xl bg-white border border-[#DED5C8] rounded-xl shadow-sm overflow-hidden">
          {/* Top Mode Tabs */}
          <div className="flex border-b border-[#E7DFD3] bg-[#FAF7F2]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`flex-1 py-3.5 px-4 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                mode === 'login'
                  ? 'border-[#A84A28] text-[#231712] bg-white'
                  : 'border-transparent text-[#6B5E55] hover:text-[#231712]'
              }`}
            >
              Sign In (All Roles)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
              }}
              className={`flex-1 py-3.5 px-4 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                mode === 'register'
                  ? 'border-[#A84A28] text-[#231712] bg-white'
                  : 'border-transparent text-[#6B5E55] hover:text-[#231712]'
              }`}
            >
              Guest Registration
            </button>
            {bootstrapStatus.needsInitialStaffSetup && (
              <button
                type="button"
                onClick={() => {
                  setMode('setup');
                  setErrorMsg(null);
                }}
                className={`flex-1 py-3.5 px-4 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                  mode === 'setup'
                    ? 'border-[#A84A28] text-[#231712] bg-white'
                    : 'border-transparent text-[#6B5E55] hover:text-[#231712]'
                }`}
              >
                First-Run Staff Setup
              </button>
            )}
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {errorMsg && (
              <div
                role="alert"
                className="text-sm text-[#8F1D1D] bg-[#FDF2F2] border border-[#F5C2C2] rounded-md px-4 py-3"
              >
                {errorMsg}
              </div>
            )}

            {mode === 'setup' && bootstrapStatus.needsInitialStaffSetup && (
              <form onSubmit={handleBootstrapStaff} className="space-y-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A84A28]">
                    <KeyRound className="w-4 h-4" aria-hidden="true" />
                    <span>One-Time Hotel Staff Initialization</span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#231712]">
                    Claim Administrator & Staff Access
                  </h1>
                  <p className="text-sm text-[#5C4E44]">
                    No administrator password has been claimed yet. Set your Admin credentials
                    below (and optionally set initial Manager & Cashier passwords). This setup locks
                    automatically once claimed.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="setup-admin-name"
                      className="block text-xs font-semibold text-[#4F433B] mb-1.5"
                    >
                      Administrator Name
                    </label>
                    <input
                      id="setup-admin-name"
                      type="text"
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      required
                      className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="setup-admin-email"
                      className="block text-xs font-semibold text-[#4F433B] mb-1.5"
                    >
                      Administrator Email
                    </label>
                    <input
                      id="setup-admin-email"
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      required
                      className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="setup-admin-pass"
                    className="block text-xs font-semibold text-[#4F433B] mb-1.5"
                  >
                    Administrator Password (min 8 characters)
                  </label>
                  <input
                    id="setup-admin-pass"
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    minLength={8}
                    required
                    placeholder="Choose a strong admin password"
                    className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md"
                  />
                </div>

                <div className="pt-3 border-t border-[#ECE4D8] grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="setup-manager-pass"
                      className="block text-xs font-semibold text-[#4F433B] mb-1.5"
                    >
                      Manager Password (optional, manager@wonderlandharar.com)
                    </label>
                    <input
                      id="setup-manager-pass"
                      type="password"
                      value={managerPassword}
                      onChange={(e) => setManagerPassword(e.target.value)}
                      minLength={6}
                      placeholder="Min 6 chars (or create later)"
                      className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="setup-cashier-pass"
                      className="block text-xs font-semibold text-[#4F433B] mb-1.5"
                    >
                      Cashier Password (optional, cashier@wonderlandharar.com)
                    </label>
                    <input
                      id="setup-cashier-pass"
                      type="password"
                      value={cashierPassword}
                      onChange={(e) => setCashierPassword(e.target.value)}
                      minLength={6}
                      placeholder="Min 6 chars (or create later)"
                      className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 bg-[#A84A28] hover:bg-[#8E3C1F] text-white text-sm font-semibold rounded-md transition-colors"
                >
                  {loading ? 'Securing Staff Accounts...' : 'Initialize Staff Portal & Enter Admin'}
                </button>
              </form>
            )}

            {mode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#231712]">
                    Select Portal Role & Sign In
                  </h1>
                  <p className="text-sm text-[#5C4E44] mt-1">
                    Access is strictly verified on the server by role permission.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ROLE_OPTIONS.map((opt) => (
                    <button
                      key={opt.role}
                      type="button"
                      onClick={() => {
                        setSelectedRole(opt.role);
                        setErrorMsg(null);
                      }}
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        selectedRole === opt.role
                          ? 'border-[#A84A28] bg-[#FAF3EB]'
                          : 'border-[#E2D6C5] bg-white hover:border-[#B5A590]'
                      }`}
                    >
                      <span className="block text-sm font-semibold text-[#231712]">
                        {opt.label}
                      </span>
                      <span className="block text-xs text-[#6B5E55] mt-0.5">{opt.hint}</span>
                    </button>
                  ))}
                </div>

                {!isEnvRolePasscode && (
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-semibold text-[#4F433B] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder={
                        selectedRole === 'guest'
                          ? 'guest@example.com'
                          : `${selectedRole}@wonderlandharar.com`
                      }
                      className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#4F433B] mb-1.5"
                  >
                    {isEnvRolePasscode ? `${selectedRole.toUpperCase()} Passcode` : 'Password'}
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[#231712] hover:bg-[#A84A28] text-white text-sm font-semibold rounded-md transition-colors"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>{loading ? 'Verifying...' : `Sign In as ${selectedRole}`}</span>
                </button>
              </form>
            )}

            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#231712]">
                    Create a Guest Account
                  </h1>
                  <p className="text-sm text-[#5C4E44] mt-1">
                    Track your reservations, request changes, view confirmations, and leave feedback.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reg-name"
                      className="block text-xs font-semibold text-[#4F433B] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      required
                      className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-phone"
                      className="block text-xs font-semibold text-[#4F433B] mb-1.5"
                    >
                      Phone Number
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      required
                      placeholder="+251 9X XXX XXXX"
                      className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-semibold text-[#4F433B] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                    className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-xs font-semibold text-[#4F433B] mb-1.5"
                  >
                    Password (min 6 characters)
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    minLength={6}
                    required
                    className="w-full h-11 px-3 text-sm border border-[#D4C5B0] rounded-md"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[#A84A28] hover:bg-[#8E3C1F] text-white text-sm font-semibold rounded-md transition-colors"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  <span>{loading ? 'Creating Account...' : 'Register Guest Account'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
