import { CheckCircle2, Printer, X } from 'lucide-react';
import { Booking } from '../types';
import { ADDON_RATES, formatDisplayDate, formatINR } from '../utils/storage';

interface ReceiptModalProps {
  booking: Booking;
  onClose: () => void;
  onViewAllBookings?: () => void;
}

export function ReceiptModal({ booking, onClose, onViewAllBookings }: ReceiptModalProps) {
  const activeAddons = (
    Object.keys(ADDON_RATES) as Array<keyof typeof ADDON_RATES>
  ).filter((key) => booking.addons[key]);

  const statusColor =
    booking.status === 'Confirmed'
      ? 'text-emerald-700'
      : booking.status === 'Completed'
        ? 'text-amber-700'
        : 'text-red-700';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
            <div>
              <h2 id="receipt-modal-title" className="text-lg font-bold text-slate-950">
                SwiftDrive Booking Receipt
              </h2>
              <p className="mt-0.5 font-mono text-xs text-slate-600 tabular-nums">
                Reference #{booking.id} · Issued {formatDisplayDate(booking.createdAt)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="no-print flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-500">Vehicle Reserved</p>
              <p className="mt-0.5 font-semibold text-slate-950">{booking.carName}</p>
              <p className="mt-0.5 font-mono text-xs text-slate-600">
                {booking.carCategory} · {booking.registrationNumber}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Reservation Status</p>
              <p className={`mt-0.5 font-semibold ${statusColor}`}>{booking.status}</p>
              <p className="mt-0.5 text-xs text-slate-600">Pickup Hub: {booking.pickupCity}</p>
            </div>
          </div>

          <dl className="grid gap-4 border-b border-slate-200 pb-5 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-500">Customer</dt>
              <dd className="mt-1 font-medium text-slate-950">{booking.customerName}</dd>
              <dd className="text-xs text-slate-600">{booking.customerEmail}</dd>
              <dd className="font-mono text-xs text-slate-600">{booking.customerPhone}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Pickup Date</dt>
              <dd className="mt-1 font-mono font-medium text-slate-950 tabular-nums">
                {formatDisplayDate(booking.pickupDate)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Return Date</dt>
              <dd className="mt-1 font-mono font-medium text-slate-950 tabular-nums">
                {formatDisplayDate(booking.returnDate)}
              </dd>
              <dd className="text-xs text-slate-600">
                Duration: {booking.days} {booking.days === 1 ? 'day' : 'days'}
              </dd>
            </div>
          </dl>

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>
                Vehicle Tariff ({booking.days} {booking.days === 1 ? 'day' : 'days'} ×{' '}
                {formatINR(booking.pricePerDay)})
              </span>
              <span className="font-mono text-slate-950 tabular-nums">
                {formatINR(booking.baseAmount)}
              </span>
            </div>

            {activeAddons.length > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>
                  Add-ons ({activeAddons.map((key) => ADDON_RATES[key].label).join(', ')})
                </span>
                <span className="font-mono text-slate-950 tabular-nums">
                  {formatINR(booking.addonsAmount)}
                </span>
              </div>
            )}

            <div className="flex justify-between text-slate-600">
              <span>GST (18%)</span>
              <span className="font-mono text-slate-950 tabular-nums">
                {formatINR(booking.gstAmount)}
              </span>
            </div>

            <div className="flex items-baseline justify-between border-t border-slate-200 pt-3">
              <span className="font-semibold text-slate-950">Total Amount</span>
              <span className="font-mono text-xl font-bold text-slate-950 tabular-nums">
                {formatINR(booking.totalAmount)}
              </span>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Printer className="h-4 w-4" />
              Print Receipt
            </button>
            {onViewAllBookings && (
              <button
                type="button"
                onClick={onViewAllBookings}
                className="inline-flex h-10 cursor-pointer items-center rounded-lg bg-blue-700 px-5 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                Go to My Bookings
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
