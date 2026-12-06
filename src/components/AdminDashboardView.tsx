import {
  Database,
  Download,
  FileText,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Booking, BookingStatus, Car, Session, User } from '../types';
import { STORAGE_KEYS, formatDisplayDate, formatINR } from '../utils/storage';
import { CarFormModal } from './CarFormModal';
import { CarImage } from './CarImage';

interface AdminDashboardViewProps {
  session: Session | null;
  cars: Car[];
  bookings: Booking[];
  users: User[];
  onSwitchToDemoAdmin: () => void;
  onNavigateAuth: () => void;
  onSaveCar: (car: Car) => void;
  onDeleteCar: (carId: string) => void;
  onToggleCarAvailability: (carId: string) => void;
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  onDeleteBooking: (bookingId: string) => void;
  onOpenReceipt: (booking: Booking) => void;
  onResetDemoData: () => void;
}

type AdminTab = 'fleet' | 'bookings' | 'storage';

export function AdminDashboardView({
  session,
  cars,
  bookings,
  users,
  onSwitchToDemoAdmin,
  onNavigateAuth,
  onSaveCar,
  onDeleteCar,
  onToggleCarAvailability,
  onUpdateBookingStatus,
  onDeleteBooking,
  onOpenReceipt,
  onResetDemoData,
}: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('fleet');
  const [fleetSearch, setFleetSearch] = useState('');
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'All' | BookingStatus>('All');
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [showCarForm, setShowCarForm] = useState(false);
  const [confirmDeleteCarId, setConfirmDeleteCarId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const filteredCars = useMemo(() => {
    const q = fleetSearch.trim().toLowerCase();
    if (!q) return cars;
    return cars.filter((c) =>
      `${c.brand} ${c.model} ${c.category} ${c.city} ${c.registrationNumber}`
        .toLowerCase()
        .includes(q)
    );
  }, [cars, fleetSearch]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings
      .filter((b) => {
        if (bookingStatusFilter !== 'All' && b.status !== bookingStatusFilter) return false;
        if (!q) return true;
        return `${b.id} ${b.customerName} ${b.customerEmail} ${b.carName} ${b.pickupCity}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [bookings, bookingSearch, bookingStatusFilter]);

  if (!session || session.role !== 'admin') {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-14">
          <ShieldAlert className="mx-auto h-9 w-9 text-slate-400 stroke-[1.5]" />
          <h1 className="mt-4 text-2xl font-bold text-slate-950">Admin Access Required</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Sign in with an administrator account to manage fleet vehicles, update customer
            reservations, and inspect browser localStorage data.
          </p>
          <p className="mt-3 font-mono text-xs text-slate-500">
            Demo Admin: admin@swiftdrive.in · admin123
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onSwitchToDemoAdmin}
              className="inline-flex h-11 cursor-pointer items-center rounded-lg bg-blue-700 px-6 text-sm font-medium text-white hover:bg-blue-800"
            >
              Sign In as Demo Admin
            </button>
            <button
              type="button"
              onClick={onNavigateAuth}
              className="inline-flex h-11 cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Go to Login Page
            </button>
          </div>
        </div>
      </section>
    );
  }

  const availableCarsCount = cars.filter((c) => c.available).length;
  const activeBookingsCount = bookings.filter((b) => b.status === 'Confirmed').length;
  const totalRevenue = bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const storageByteSize = new Blob([
    JSON.stringify({ cars, bookings, users, session }),
  ]).size;

  const handleExportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      storageKeys: STORAGE_KEYS,
      data: {
        swiftdrive_cars: cars,
        swiftdrive_bookings: bookings,
        swiftdrive_users: users.map(({ password: _redacted, ...safeUser }) => safeUser),
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'swiftdrive-localstorage-backup.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Row */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-700">Operations Console</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage vehicles, customer reservations, and browser localStorage records.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingCar(null);
            setShowCarForm(true);
          }}
          className="inline-flex h-10 cursor-pointer items-center gap-2 self-start rounded-lg bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800 sm:self-auto whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Vehicle
        </button>
      </div>

      {/* KPI Summary Strip */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Fleet Availability</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {availableCarsCount} / {cars.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Vehicles ready for rental</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Active Bookings</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {activeBookingsCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Confirmed out of {bookings.length} total</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Gross Rental Revenue</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {formatINR(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Confirmed &amp; completed trips</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Registered Accounts</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {users.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Stored in swiftdrive_users</p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="mt-8 flex items-center justify-between border-b border-slate-200">
        <div role="tablist" aria-label="Admin sections" className="flex items-center gap-6">
          {(
            [
              { id: 'fleet', label: `Fleet Inventory (${cars.length})` },
              { id: 'bookings', label: `Bookings Ledger (${bookings.length})` },
              { id: 'storage', label: 'Users & LocalStorage' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative cursor-pointer pb-3.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-slate-950 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-blue-700'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Fleet Inventory CRUD */}
      {activeTab === 'fleet' && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={fleetSearch}
                onChange={(e) => setFleetSearch(e.target.value)}
                placeholder="Search fleet by model, city, reg..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>
            <p className="text-xs text-slate-500">
              Showing {filteredCars.length} of {cars.length} vehicles
            </p>
          </div>

          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Segment &amp; Hub</th>
                  <th className="px-4 py-3">Specs</th>
                  <th className="px-4 py-3 text-right">Daily Rate</th>
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCars.map((car) => {
                  const isDeleting = confirmDeleteCarId === car.id;
                  return (
                    <tr key={car.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100">
                            <CarImage
                              src={car.imageUrl}
                              alt={`${car.brand} ${car.model}`}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-950">
                              {car.brand} {car.model}
                            </p>
                            <p className="font-mono text-xs text-slate-500">
                              {car.registrationNumber} · {car.year}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <p className="font-medium text-slate-900">{car.category}</p>
                        <p className="text-xs text-slate-500">{car.city}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {car.fuelType} · {car.transmission} · {car.seats} Seats
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-slate-950 tabular-nums">
                        {formatINR(car.pricePerDay)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onToggleCarAvailability(car.id)}
                          className={`cursor-pointer text-xs font-semibold underline-offset-4 hover:underline ${
                            car.available ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {car.available ? 'Available' : 'Unavailable'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isDeleting ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteCar(car.id);
                                setConfirmDeleteCarId(null);
                              }}
                              className="h-8 cursor-pointer rounded-md bg-red-700 px-2.5 text-xs font-semibold text-white hover:bg-red-800"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCarId(null)}
                              className="h-8 cursor-pointer rounded-md border border-slate-200 px-2.5 text-xs text-slate-700 hover:bg-slate-50"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCar(car);
                                setShowCarForm(true);
                              }}
                              aria-label={`Edit ${car.brand} ${car.model}`}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCarId(car.id)}
                              aria-label={`Delete ${car.brand} ${car.model}`}
                              className="inline-flex h-8 cursor-pointer items-center rounded-md border border-slate-200 px-2 text-red-700 hover:border-red-200 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredCars.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-500">
                      No fleet vehicles match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Bookings Ledger */}
      {activeTab === 'bookings' && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search ID, customer, car..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['All', 'Confirmed', 'Completed', 'Cancelled'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setBookingStatusFilter(status)}
                  className={`h-8 cursor-pointer rounded-md px-3 text-xs font-semibold transition-colors ${
                    bookingStatusFilter === status
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Vehicle &amp; Hub</th>
                  <th className="px-4 py-3">Trip Dates</th>
                  <th className="px-4 py-3 text-right">Total (INR)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {booking.id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-950">{booking.customerName}</p>
                      <p className="text-xs text-slate-500">{booking.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{booking.carName}</p>
                      <p className="text-xs text-slate-500">{booking.pickupCity}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums">
                      {formatDisplayDate(booking.pickupDate)} →{' '}
                      {formatDisplayDate(booking.returnDate)}
                      <span className="block text-slate-500">
                        {booking.days} {booking.days === 1 ? 'day' : 'days'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-950 tabular-nums">
                      {formatINR(booking.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Change status for booking ${booking.id}`}
                        value={booking.status}
                        onChange={(e) =>
                          onUpdateBookingStatus(booking.id, e.target.value as BookingStatus)
                        }
                        className={`h-8 rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold focus:border-blue-700 focus:outline-none ${
                          booking.status === 'Confirmed'
                            ? 'text-emerald-700'
                            : booking.status === 'Completed'
                              ? 'text-amber-700'
                              : 'text-red-700'
                        }`}
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenReceipt(booking)}
                          aria-label={`View receipt for ${booking.id}`}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Receipt
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteBooking(booking.id)}
                          aria-label={`Delete booking ${booking.id}`}
                          className="inline-flex h-8 cursor-pointer items-center rounded-md border border-slate-200 px-2 text-red-700 hover:border-red-200 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredBookings.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-500">
                      No booking records match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Users & LocalStorage Controls */}
      {activeTab === 'storage' && (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="text-base font-semibold text-slate-950">Registered Accounts</h2>
            <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email &amp; Phone</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3 text-right">Bookings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => {
                    const userTripCount = bookings.filter((b) => b.userId === u.id).length;
                    return (
                      <tr key={u.id}>
                        <td className="px-4 py-3 font-medium text-slate-950">{u.name}</td>
                        <td className="px-4 py-3">
                          <p className="text-slate-700">{u.email}</p>
                          <p className="font-mono text-xs text-slate-500">{u.phone}</p>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium capitalize text-slate-700">
                          {u.role}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-900 tabular-nums">
                          {userTripCount}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-blue-700" />
                <h2 className="text-base font-semibold text-slate-950">
                  Browser LocalStorage Inspector
                </h2>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                All fleet items, users, and bookings persist locally in your browser under the
                following keys:
              </p>

              <dl className="mt-4 space-y-2 border-y border-slate-200 py-3 font-mono text-xs tabular-nums">
                <div className="flex justify-between">
                  <dt className="text-slate-600">{STORAGE_KEYS.CARS}</dt>
                  <dd className="font-semibold text-slate-950">{cars.length} items</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">{STORAGE_KEYS.BOOKINGS}</dt>
                  <dd className="font-semibold text-slate-950">{bookings.length} items</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">{STORAGE_KEYS.USERS}</dt>
                  <dd className="font-semibold text-slate-950">{users.length} items</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Approx. Payload</dt>
                  <dd className="font-semibold text-slate-950">
                    {(storageByteSize / 1024).toFixed(1)} KB
                  </dd>
                </div>
              </dl>

              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={handleExportJSON}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-900 hover:bg-slate-100"
                >
                  <Download className="h-4 w-4" />
                  Export JSON Backup
                </button>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset Demo Data
                  </button>
                ) : (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                    <p className="text-xs text-red-900">
                      Restore the original 6 showroom cars, sample bookings, and demo accounts?
                    </p>
                    <div className="mt-2.5 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetDemoData();
                          setConfirmReset(false);
                        }}
                        className="h-8 flex-1 cursor-pointer rounded-md bg-red-700 text-xs font-semibold text-white hover:bg-red-800"
                      >
                        Yes, Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="h-8 flex-1 cursor-pointer rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showCarForm && (
        <CarFormModal
          initialCar={editingCar}
          onClose={() => {
            setShowCarForm(false);
            setEditingCar(null);
          }}
          onSave={(car) => {
            onSaveCar(car);
            setShowCarForm(false);
            setEditingCar(null);
          }}
        />
      )}
    </section>
  );
}
