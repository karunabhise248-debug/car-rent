import { ArrowRight, Calendar, FileText, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Booking, BookingStatus, Session } from '../types';
import { formatDisplayDate, formatINR } from '../utils/storage';
import { CarImage } from './CarImage';

interface MyBookingsViewProps {
  session: Session | null;
  bookings: Booking[];
  onNavigateAuth: () => void;
  onNavigateFleet: () => void;
  onOpenReceipt: (booking: Booking) => void;
  onCancelBooking: (bookingId: string) => void;
}

export function MyBookingsView({
  session,
  bookings,
  onNavigateAuth,
  onNavigateFleet,
  onOpenReceipt,
  onCancelBooking,
}: MyBookingsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const userBookings = useMemo(() => {
    if (!session) return [];
    return bookings
      .filter((b) => b.userId === session.userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [bookings, session]);

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'All') return userBookings;
    return userBookings.filter((b) => b.status === statusFilter);
  }, [userBookings, statusFilter]);

  if (!session) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-14">
          <Calendar className="mx-auto h-9 w-9 text-slate-400 stroke-[1.5]" />
          <h1 className="mt-4 text-2xl font-bold text-slate-950">Sign in to view your bookings</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Access upcoming reservations, download digital GST receipts, or cancel trips saved in
            your account.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onNavigateAuth}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-blue-700 px-6 text-sm font-medium text-white hover:bg-blue-800"
            >
              Sign In / Register
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNavigateFleet}
              className="inline-flex h-11 cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Browse Fleet
            </button>
          </div>
        </div>
      </section>
    );
  }

  const totalSpent = userBookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-700">Customer Portal</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">My Bookings</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Signed in as {session.name} · {userBookings.length} total{' '}
            {userBookings.length === 1 ? 'reservation' : 'reservations'} · Total value{' '}
            <span className="font-mono font-medium text-slate-900 tabular-nums">
              {formatINR(totalSpent)}
            </span>
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter bookings by status"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start md:self-auto"
        >
          {(['All', 'Confirmed', 'Completed', 'Cancelled'] as const).map((status) => {
            const active = statusFilter === status;
            const count =
              status === 'All'
                ? userBookings.length
                : userBookings.filter((b) => b.status === status).length;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(status)}
                className={`h-9 cursor-pointer rounded-md px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {status}{' '}
                <span className="ml-1 font-mono text-[11px] text-slate-500 tabular-nums">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-slate-950">
            {statusFilter === 'All'
              ? 'No bookings found yet'
              : `No ${statusFilter.toLowerCase()} bookings`}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Explore our hatchbacks, sedans, and SUVs to schedule your next self-drive trip.
          </p>
          <button
            type="button"
            onClick={onNavigateFleet}
            className="mt-6 inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-medium text-white hover:bg-blue-800"
          >
            Explore Fleet
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {filteredBookings.map((booking) => {
            const statusTextClass =
              booking.status === 'Confirmed'
                ? 'text-emerald-700'
                : booking.status === 'Completed'
                  ? 'text-amber-700'
                  : 'text-red-700';

            const isConfirmingCancel = confirmCancelId === booking.id;

            return (
              <article
                key={booking.id}
                className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-12 md:items-center"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 md:col-span-3">
                  <CarImage
                    src={booking.carImage}
                    alt={booking.carName}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="md:col-span-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-medium text-slate-600 tabular-nums">
                      #{booking.id}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className={`font-semibold ${statusTextClass}`}>{booking.status}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-500">Hub: {booking.pickupCity}</span>
                  </div>

                  <h2 className="mt-1.5 text-lg font-semibold text-slate-950">
                    {booking.carName}
                  </h2>

                  <dl className="mt-3 grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
                    <div>
                      <dt className="text-slate-500">Pickup</dt>
                      <dd className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums">
                        {formatDisplayDate(booking.pickupDate)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Return</dt>
                      <dd className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums">
                        {formatDisplayDate(booking.returnDate)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Duration</dt>
                      <dd className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums">
                        {booking.days} {booking.days === 1 ? 'day' : 'days'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 md:col-span-3 md:items-end md:border-t-0 md:pt-0">
                  <div className="md:text-right">
                    <p className="text-xs text-slate-500">Total Paid (incl. GST)</p>
                    <p className="mt-0.5 font-mono text-xl font-bold text-slate-950 tabular-nums">
                      {formatINR(booking.totalAmount)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 md:justify-end">
                    <button
                      type="button"
                      onClick={() => onOpenReceipt(booking)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Receipt
                    </button>

                    {booking.status === 'Confirmed' && !isConfirmingCancel && (
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(booking.id)}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 text-xs font-medium text-red-700 hover:bg-red-50 whitespace-nowrap shrink-0"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    )}

                    {isConfirmingCancel && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onCancelBooking(booking.id);
                            setConfirmCancelId(null);
                          }}
                          className="h-9 cursor-pointer rounded-lg bg-red-700 px-3 text-xs font-semibold text-white hover:bg-red-800 whitespace-nowrap shrink-0"
                        >
                          Confirm Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(null)}
                          className="h-9 cursor-pointer rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                        >
                          Keep
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
