import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  BedDouble,
  CalendarDays,
  Check,
  Mail,
  Settings,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import type {
  ContactInquiry,
  HotelContentSettings,
  HotelService,
  PublicUser,
  Reservation,
  ReservationStatus,
  RoomCategory,
  RoomUnit,
  UserRole,
} from '../../types/hotel.ts';
import { formatETB } from '../../utils/bookingMath.ts';

interface AdminDashboardProps {
  token: string;
  onPublicDataChanged: () => void;
}

type AdminTab = 'rooms' | 'reservations' | 'users' | 'services' | 'settings' | 'inquiries';

interface AdminOverviewData {
  users: PublicUser[];
  roomCategories: RoomCategory[];
  roomUnits: RoomUnit[];
  services: HotelService[];
  reservations: Reservation[];
  inquiries: ContactInquiry[];
  settings: HotelContentSettings;
}

export function AdminDashboard({ token, onPublicDataChanged }: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('rooms');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  // Room rate edits map
  const [priceDrafts, setPriceDrafts] = useState<
    Record<string, { nonRefundablePrice: string; freeCancellationPrice: string; totalUnits: string }>
  >({});

  // New user form
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('+251 98 566 4545');
  const [newUserRole, setNewUserRole] = useState<UserRole>('cashier');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserDept, setNewUserDept] = useState('Front Desk & Billing');

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<HotelContentSettings | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json: AdminOverviewData = await res.json();
        setData(json);
        setSettingsDraft(json.settings);
        const drafts: Record<
          string,
          { nonRefundablePrice: string; freeCancellationPrice: string; totalUnits: string }
        > = {};
        for (const c of json.roomCategories) {
          drafts[c.id] = {
            nonRefundablePrice: String(c.nonRefundablePrice),
            freeCancellationPrice: String(c.freeCancellationPrice),
            totalUnits: String(c.totalUnits),
          };
        }
        setPriceDrafts(drafts);
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSaveCategory = async (categoryId: string) => {
    const draft = priceDrafts[categoryId];
    if (!draft) return;
    setNotice(null);
    const res = await fetch(`/api/admin/rooms/categories/${categoryId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        nonRefundablePrice: Number(draft.nonRefundablePrice),
        freeCancellationPrice: Number(draft.freeCancellationPrice),
        totalUnits: Number(draft.totalUnits),
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setNotice(`Updated rates and capacity for ${json.category.name}. Public website synced.`);
      await loadOverview();
      onPublicDataChanged();
    } else {
      setNotice(json.error || 'Could not update room category.');
    }
  };

  const handleUnitStatus = async (unitId: string, status: RoomUnit['status']) => {
    const res = await fetch(`/api/admin/rooms/units/${unitId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadOverview();
      onPublicDataChanged();
    }
  };

  const handleReservationUpdate = async (
    id: string,
    status: ReservationStatus,
    assignedRoomNumber?: string
  ) => {
    const res = await fetch(`/api/admin/reservations/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status, assignedRoomNumber }),
    });
    if (res.ok) {
      setNotice('Reservation updated.');
      await loadOverview();
    }
  };

  const handleCreateUser = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        fullName: newUserName,
        email: newUserEmail,
        phone: newUserPhone,
        role: newUserRole,
        password: newUserPass,
        department: newUserDept,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setNotice(`Created ${json.user.role} account for ${json.user.email}.`);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPass('');
      await loadOverview();
    } else {
      setNotice(json.error || 'Could not create user.');
    }
  };

  const handleUserToggleActive = async (u: PublicUser) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ active: !u.active }),
    });
    const json = await res.json();
    if (res.ok) {
      setNotice(`Account for ${u.email} ${json.user.active ? 'activated' : 'suspended'}.`);
      await loadOverview();
    } else {
      setNotice(json.error || 'Unable to change user status.');
    }
  };

  const handleUserRoleChange = async (u: PublicUser, role: UserRole) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      setNotice(`Updated ${u.fullName} permission role to ${role}.`);
      await loadOverview();
    }
  };

  const handleToggleService = async (srv: HotelService) => {
    const res = await fetch(`/api/admin/services/${srv.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ active: !srv.active }),
    });
    if (res.ok) {
      await loadOverview();
      onPublicDataChanged();
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settingsDraft),
    });
    if (res.ok) {
      setNotice('Website content and hotel policies updated.');
      await loadOverview();
      onPublicDataChanged();
    }
  };

  const handleMarkInquiryReplied = async (id: string) => {
    const res = await fetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: 'replied' }),
    });
    if (res.ok) {
      await loadOverview();
    }
  };

  if (loading || !data) {
    return <p className="text-sm text-[#6B5E55]">Loading hotel administration console...</p>;
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof BedDouble }> = [
    { id: 'rooms', label: 'Rooms & Prices', icon: BedDouble },
    { id: 'reservations', label: 'Reservations', icon: CalendarDays },
    { id: 'users', label: 'Users & Staff', icon: Users },
    { id: 'services', label: 'Hotel Services', icon: Sparkles },
    { id: 'settings', label: 'Website Content', icon: Settings },
    { id: 'inquiries', label: `Messages (${data.inquiries.length})`, icon: Mail },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#231712]">
          Hotel System Administration
        </h1>
        <p className="text-sm text-[#5C4E44]">
          Control room rates, physical unit status, reservations, staff permissions, and public site copy.
        </p>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#DFD4C4] pb-3">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#231712] text-white'
                  : 'bg-white border border-[#E2D6C5] text-[#4F433B] hover:border-[#231712]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {notice && (
        <div
          role="status"
          className="text-sm bg-[#ECF7F0] border border-[#BFE2CC] text-[#163F28] rounded-md px-4 py-3"
        >
          {notice}
        </div>
      )}

      {/* TAB 1: ROOMS & PRICING */}
      {tab === 'rooms' && (
        <div className="space-y-6">
          <section className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#231712]">
              Room Categories & Reference Rates (ETB)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.roomCategories.map((cat) => {
                const draft = priceDrafts[cat.id] || {
                  nonRefundablePrice: String(cat.nonRefundablePrice),
                  freeCancellationPrice: String(cat.freeCancellationPrice),
                  totalUnits: String(cat.totalUnits),
                };
                return (
                  <div
                    key={cat.id}
                    className="p-4 rounded-lg border border-[#E2D6C5] bg-[#FAF7F2] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-[#231712]">{cat.name}</h3>
                      <span className="text-xs text-[#6B5E55]">Max {cat.maxGuests} guests</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label
                          htmlFor={`nr-${cat.id}`}
                          className="block text-[11px] font-semibold text-[#5C4E44] mb-1"
                        >
                          Non-refundable
                        </label>
                        <input
                          id={`nr-${cat.id}`}
                          type="number"
                          value={draft.nonRefundablePrice}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [cat.id]: { ...draft, nonRefundablePrice: e.target.value },
                            }))
                          }
                          className="w-full h-9 px-2.5 text-xs bg-white border border-[#D4C5B0] rounded tabular-nums"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`fc-${cat.id}`}
                          className="block text-[11px] font-semibold text-[#5C4E44] mb-1"
                        >
                          Free Cancel
                        </label>
                        <input
                          id={`fc-${cat.id}`}
                          type="number"
                          value={draft.freeCancellationPrice}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [cat.id]: { ...draft, freeCancellationPrice: e.target.value },
                            }))
                          }
                          className="w-full h-9 px-2.5 text-xs bg-white border border-[#D4C5B0] rounded tabular-nums"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`units-${cat.id}`}
                          className="block text-[11px] font-semibold text-[#5C4E44] mb-1"
                        >
                          Total Rooms
                        </label>
                        <input
                          id={`units-${cat.id}`}
                          type="number"
                          value={draft.totalUnits}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [cat.id]: { ...draft, totalUnits: e.target.value },
                            }))
                          }
                          className="w-full h-9 px-2.5 text-xs bg-white border border-[#D4C5B0] rounded tabular-nums"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSaveCategory(cat.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#A84A28] hover:bg-[#8E3C1F] text-white text-xs font-semibold rounded transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Save {cat.name} Rates</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#231712]">
              Room Unit Housekeeping & Readiness
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {data.roomUnits.map((unit) => (
                <div
                  key={unit.id}
                  className="p-3 border border-[#E2D6C5] rounded-md flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-mono font-semibold text-[#231712]">Room {unit.roomNumber}</p>
                    <p className="text-[#6B5E55]">Floor {unit.floor}</p>
                  </div>
                  <select
                    aria-label={`Status for room ${unit.roomNumber}`}
                    value={unit.status}
                    onChange={(e) =>
                      handleUnitStatus(unit.id, e.target.value as RoomUnit['status'])
                    }
                    className="h-8 px-2 text-xs border border-[#D4C5B0] rounded bg-white"
                  >
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="cleaning">Cleaning</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: RESERVATIONS */}
      {tab === 'reservations' && (
        <section className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#231712]">
            All Hotel Reservations & Inquiries
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E5DAC9] text-[#6B5E55] uppercase">
                  <th className="py-2.5 pr-3">Ref</th>
                  <th className="py-2.5 pr-3">Guest</th>
                  <th className="py-2.5 pr-3">Room & Dates</th>
                  <th className="py-2.5 pr-3 text-right">Total</th>
                  <th className="py-2.5 pr-3">Assigned #</th>
                  <th className="py-2.5">Workflow Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7DB]">
                {data.reservations.map((res) => (
                  <tr key={res.id}>
                    <td className="py-3 pr-3 font-mono font-semibold">{res.referenceCode}</td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-[#231712]">{res.fullName}</p>
                      <p className="text-[#6B5E55]">{res.phone}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-medium">{res.roomCategoryName}</p>
                      <p className="tabular-nums text-[#6B5E55]">
                        {res.checkIn} → {res.checkOut}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums font-semibold">
                      {formatETB(res.estimatedTotal)}
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="text"
                        defaultValue={res.assignedRoomNumber || ''}
                        placeholder="e.g. 201"
                        aria-label={`Assign room number for ${res.referenceCode}`}
                        onBlur={(e) => {
                          if (e.target.value !== (res.assignedRoomNumber || '')) {
                            handleReservationUpdate(res.id, res.status, e.target.value);
                          }
                        }}
                        className="w-20 h-8 px-2 border border-[#D4C5B0] rounded text-xs font-mono"
                      />
                    </td>
                    <td className="py-3">
                      <select
                        aria-label={`Status for ${res.referenceCode}`}
                        value={res.status}
                        onChange={(e) =>
                          handleReservationUpdate(
                            res.id,
                            e.target.value as ReservationStatus,
                            res.assignedRoomNumber
                          )
                        }
                        className="h-8 px-2 border border-[#D4C5B0] rounded bg-white text-xs"
                      >
                        <option value="inquiry">Inquiry</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="checked_in">Checked In</option>
                        <option value="checked_out">Checked Out</option>
                        <option value="cancellation_requested">Cancellation Requested</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: USERS & STAFF */}
      {tab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateUser}
            className="lg:col-span-5 bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#A84A28]" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-[#231712]">
                Create Staff or User Account
              </h2>
            </div>

            <div>
              <label htmlFor="nu-name" className="block text-xs font-semibold text-[#4F433B] mb-1">
                Full Name
              </label>
              <input
                id="nu-name"
                type="text"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                required
                className="w-full h-10 px-3 text-sm border border-[#D4C5B0] rounded-md"
              />
            </div>

            <div>
              <label htmlFor="nu-email" className="block text-xs font-semibold text-[#4F433B] mb-1">
                Email
              </label>
              <input
                id="nu-email"
                type="email"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                required
                className="w-full h-10 px-3 text-sm border border-[#D4C5B0] rounded-md"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="nu-role"
                  className="block text-xs font-semibold text-[#4F433B] mb-1"
                >
                  Permission Role
                </label>
                <select
                  id="nu-role"
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                  className="w-full h-10 px-2.5 text-sm border border-[#D4C5B0] rounded-md bg-white"
                >
                  <option value="cashier">Cashier</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                  <option value="guest">Guest</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="nu-dept"
                  className="block text-xs font-semibold text-[#4F433B] mb-1"
                >
                  Department
                </label>
                <input
                  id="nu-dept"
                  type="text"
                  value={newUserDept}
                  onChange={(e) => setNewUserDept(e.target.value)}
                  className="w-full h-10 px-3 text-sm border border-[#D4C5B0] rounded-md"
                />
              </div>
            </div>

            <div>
              <label htmlFor="nu-pass" className="block text-xs font-semibold text-[#4F433B] mb-1">
                Password (min 6 characters)
              </label>
              <input
                id="nu-pass"
                type="password"
                value={newUserPass}
                onChange={(e) => setNewUserPass(e.target.value)}
                required
                minLength={6}
                className="w-full h-10 px-3 text-sm border border-[#D4C5B0] rounded-md"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#A84A28] hover:bg-[#8E3C1F] text-white text-xs font-semibold rounded-md transition-colors"
            >
              Create Account
            </button>
          </form>

          <section className="lg:col-span-7 bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#231712]">
              Registered Accounts & Role Permissions ({data.users.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E5DAC9] text-[#6B5E55] uppercase">
                    <th className="py-2 pr-3">User</th>
                    <th className="py-2 pr-3">Role</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE7DB]">
                  {data.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-[#231712]">{u.fullName}</p>
                        <p className="text-[#6B5E55]">{u.email}</p>
                      </td>
                      <td className="py-2.5 pr-3">
                        <select
                          aria-label={`Role for ${u.email}`}
                          value={u.role}
                          onChange={(e) => handleUserRoleChange(u, e.target.value as UserRole)}
                          className="h-8 px-2 border border-[#D4C5B0] rounded bg-white text-xs"
                        >
                          <option value="guest">Guest</option>
                          <option value="cashier">Cashier</option>
                          <option value="manager">Manager</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="py-2.5 pr-3 font-semibold">
                        {u.active ? 'Active' : 'Suspended'}
                      </td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={() => handleUserToggleActive(u)}
                          className="text-xs font-semibold text-[#A84A28] hover:underline"
                        >
                          {u.active ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: HOTEL SERVICES */}
      {tab === 'services' && (
        <section className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#231712]">
            Hotel Hospitality & Wellness Services
          </h2>
          <div className="divide-y divide-[#EFE7DB]">
            {data.services.map((srv) => (
              <div
                key={srv.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="font-semibold text-[#231712]">{srv.title}</p>
                  <p className="text-xs text-[#6B5E55]">
                    {srv.hours} · {srv.priceNote}
                  </p>
                  <p className="text-sm text-[#4F433B]">{srv.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleService(srv)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded border shrink-0 ${
                    srv.active
                      ? 'border-[#1F5E3B] text-[#1F5E3B] bg-[#ECF7F0]'
                      : 'border-[#9C2B2B] text-[#9C2B2B] bg-[#FDF2F2]'
                  }`}
                >
                  {srv.active ? 'Published on Site' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 5: WEBSITE CONTENT & SETTINGS */}
      {tab === 'settings' && settingsDraft && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display text-2xl font-semibold text-[#231712]">
            Website Copy & Hotel Policy Settings
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="set-hero-en"
                className="block text-xs font-semibold text-[#4F433B] mb-1"
              >
                Hero Headline (English)
              </label>
              <input
                id="set-hero-en"
                type="text"
                value={settingsDraft.heroHeadlineEn}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, heroHeadlineEn: e.target.value })
                }
                className="w-full h-10 px-3 text-sm border border-[#D4C5B0] rounded-md"
              />
            </div>

            <div>
              <label
                htmlFor="set-hero-am"
                className="block text-xs font-semibold text-[#4F433B] mb-1"
              >
                Hero Headline (Amharic)
              </label>
              <input
                id="set-hero-am"
                type="text"
                value={settingsDraft.heroHeadlineAm}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, heroHeadlineAm: e.target.value })
                }
                className="w-full h-10 px-3 text-sm border border-[#D4C5B0] rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="set-welcome-en"
                className="block text-xs font-semibold text-[#4F433B] mb-1"
              >
                Welcome Story (English)
              </label>
              <textarea
                id="set-welcome-en"
                rows={3}
                value={settingsDraft.welcomeTextEn}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, welcomeTextEn: e.target.value })
                }
                className="w-full p-2.5 text-sm border border-[#D4C5B0] rounded-md"
              />
            </div>

            <div>
              <label
                htmlFor="set-welcome-am"
                className="block text-xs font-semibold text-[#4F433B] mb-1"
              >
                Welcome Story (Amharic)
              </label>
              <textarea
                id="set-welcome-am"
                rows={3}
                value={settingsDraft.welcomeTextAm}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, welcomeTextAm: e.target.value })
                }
                className="w-full p-2.5 text-sm border border-[#D4C5B0] rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="set-checkin"
                className="block text-xs font-semibold text-[#4F433B] mb-1"
              >
                Check-in Time
              </label>
              <input
                id="set-checkin"
                type="text"
                value={settingsDraft.checkInTime}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, checkInTime: e.target.value })
                }
                className="w-full h-10 px-3 text-sm border border-[#D4C5B0] rounded-md"
              />
            </div>
            <div>
              <label
                htmlFor="set-checkout"
                className="block text-xs font-semibold text-[#4F433B] mb-1"
              >
                Check-out Time
              </label>
              <input
                id="set-checkout"
                type="text"
                value={settingsDraft.checkOutTime}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, checkOutTime: e.target.value })
                }
                className="w-full h-10 px-3 text-sm border border-[#D4C5B0] rounded-md"
              />
            </div>
            <div>
              <label
                htmlFor="set-quiet"
                className="block text-xs font-semibold text-[#4F433B] mb-1"
              >
                Quiet Hours
              </label>
              <input
                id="set-quiet"
                type="text"
                value={settingsDraft.quietHours}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, quietHours: e.target.value })
                }
                className="w-full h-10 px-3 text-sm border border-[#D4C5B0] rounded-md"
              />
            </div>
            <div>
              <label
                htmlFor="set-phone"
                className="block text-xs font-semibold text-[#4F433B] mb-1"
              >
                Phone Number
              </label>
              <input
                id="set-phone"
                type="text"
                value={settingsDraft.phone}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                className="w-full h-10 px-3 text-sm border border-[#D4C5B0] rounded-md"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-[#A84A28] hover:bg-[#8E3C1F] text-white text-xs font-semibold rounded-md transition-colors"
          >
            Save & Publish Website Settings
          </button>
        </form>
      )}

      {/* TAB 6: CONTACT INQUIRIES */}
      {tab === 'inquiries' && (
        <section className="bg-white border border-[#E2D6C5] rounded-xl p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#231712]">
            Guest Contact Messages
          </h2>
          {data.inquiries.length === 0 ? (
            <p className="text-sm text-[#6B5E55]">No contact form messages yet.</p>
          ) : (
            <div className="divide-y divide-[#EFE7DB]">
              {data.inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#231712]">
                      {inq.subject} — {inq.fullName} ({inq.email})
                    </p>
                    <p className="text-sm text-[#4F433B]">{inq.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleMarkInquiryReplied(inq.id)}
                    className="px-3 py-1.5 text-xs font-semibold border border-[#D4C5B0] rounded-md shrink-0"
                  >
                    {inq.status === 'replied' ? 'Replied' : 'Mark Replied'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
