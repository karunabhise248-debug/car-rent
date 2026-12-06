import { AlertCircle, Calendar, Check, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Booking, BookingAddons, Car, PendingBookingDraft, Session } from '../types';
import {
  ADDON_RATES,
  CITIES,
  calculateFareBreakdown,
  calculateRentalDays,
  findConflictingBooking,
  formatDisplayDate,
  formatINR,
  toISODate,
} from '../utils/storage';
import { CarImage } from './CarImage';

interface CarBookingModalProps {
  car: Car;
  bookings: Booking[];
  session: Session | null;
  initialPickupCity: string;
  initialPickupDate: string;
  initialReturnDate: string;
  initialAddons?: BookingAddons;
  onClose: () => void;
  onRequireAuth: (draft: PendingBookingDraft) => void;
  onConfirmBooking: (draft: PendingBookingDraft) => void;
}

export function CarBookingModal({
  car,
  bookings,
  session,
  initialPickupCity,
  initialPickupDate,
  initialReturnDate,
  initialAddons,
  onClose,
  onRequireAuth,
  onConfirmBooking,
}: CarBookingModalProps) {
  const today = toISODate(0);
  const [pickupCity, setPickupCity] = useState(initialPickupCity || car.city);
  const [pickupDate, setPickupDate] = useState(initialPickupDate || toISODate(1));
  const [returnDate, setReturnDate] = useState(initialReturnDate || toISODate(3));
  const [addons, setAddons] = useState<BookingAddons>(
    initialAddons || { gps: false, childSeat: false, fullInsurance: false }
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const rentalDays = calculateRentalDays(pickupDate, returnDate);
  const datesInvalid = !pickupDate || !returnDate || rentalDays < 1;
  const conflictingBooking = !datesInvalid
    ? findConflictingBooking(bookings, car.id, pickupDate, returnDate)
    : null;

  const upcomingCarBookings = bookings
    .filter((b) => b.carId === car.id && b.status === 'Confirmed' && b.returnDate >= today)
    .sort((a, b) => a.pickupDate.localeCompare(b.pickupDate));

  const fare = calculateFareBreakdown(car.pricePerDay, Math.max(1, rentalDays), addons);

  const canProceed = car.available && !datesInvalid && !conflictingBooking;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canProceed) return;

    const draft: PendingBookingDraft = {
      carId: car.id,
      pickupCity,
      pickupDate,
      returnDate,
      addons,
    };

    if (!session) {
      onRequireAuth(draft);
      return;
    }

    onConfirmBooking(draft);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {car.category} · {car.year} Model · {car.registrationNumber}
            </p>
            <h2 id="booking-modal-title" className="text-xl font-bold text-slate-950">
              {car.brand} {car.model}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close vehicle details"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-950"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-8 p-6 lg:grid-cols-12">
          {/* Left Column: Vehicle Showcase & Specs */}
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <CarImage
                src={car.imageUrl}
                alt={`${car.brand} ${car.model}`}
                className="h-full w-full object-cover"
              />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">{car.description}</p>

            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-slate-200 pt-5 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-500">Transmission</dt>
                <dd className="mt-0.5 font-medium text-slate-950">{car.transmission}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Fuel Type</dt>
                <dd className="mt-0.5 font-medium text-slate-950">{car.fuelType}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Seating</dt>
                <dd className="mt-0.5 font-medium text-slate-950">{car.seats} Passengers</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Fuel Economy</dt>
                <dd className="mt-0.5 font-mono text-sm font-medium text-slate-950 tabular-nums">
                  {car.mileage}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Luggage Space</dt>
                <dd className="mt-0.5 font-medium text-slate-950">{car.luggageBags} Large Bags</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Showroom Rating</dt>
                <dd className="mt-0.5 font-mono text-sm font-medium text-slate-950 tabular-nums">
                  {car.rating.toFixed(1)} / 5.0
                </dd>
              </div>
            </dl>

            {upcomingCarBookings.length > 0 && (
              <div className="mt-6 border-t border-slate-200 pt-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Calendar className="h-3.5 w-3.5 text-slate-500" />
                  Existing Confirmed Dates for This Car
                </p>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  {upcomingCarBookings.map((b) => (
                    <li key={b.id} className="font-mono tabular-nums">
                      {formatDisplayDate(b.pickupDate)} — {formatDisplayDate(b.returnDate)} (
                      {b.id})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Column: Contiguous Booking Calculator */}
          <form onSubmit={handleSubmit} className="flex flex-col lg:col-span-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
              <div className="flex items-baseline justify-between border-b border-slate-200 pb-4">
                <div>
                  <span className="font-mono text-2xl font-bold text-slate-950 tabular-nums">
                    {formatINR(car.pricePerDay)}
                  </span>
                  <span className="ml-1.5 text-sm text-slate-500">/ day</span>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    car.available ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {car.available ? 'Available for Booking' : 'Currently Unavailable'}
                </span>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="modal-city"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Pickup Hub City
                  </label>
                  <select
                    id="modal-city"
                    value={pickupCity}
                    onChange={(e) => setPickupCity(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  >
                    {Array.from(new Set([car.city, ...CITIES])).map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="modal-pickup"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Pickup Date
                    </label>
                    <input
                      id="modal-pickup"
                      type="date"
                      min={today}
                      required
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="modal-return"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Return Date
                    </label>
                    <input
                      id="modal-return"
                      type="date"
                      min={pickupDate || today}
                      required
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Optional Add-ons */}
                <div>
                  <p className="text-xs font-medium text-slate-700">Optional Trip Add-ons</p>
                  <div className="mt-2 space-y-2">
                    {(
                      Object.keys(ADDON_RATES) as Array<keyof typeof ADDON_RATES>
                    ).map((key) => {
                      const item = ADDON_RATES[key];
                      const checked = addons[key];
                      return (
                        <label
                          key={key}
                          className={`flex cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
                            checked
                              ? 'border-blue-700 bg-blue-50/50 text-slate-950'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setAddons((prev) => ({ ...prev, [key]: e.target.checked }))
                              }
                              className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
                            />
                            <span className="font-medium">{item.label}</span>
                          </span>
                          <span className="font-mono text-xs text-slate-600 tabular-nums">
                            +{formatINR(item.dailyRate)}/day
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Validation Alerts */}
              {!car.available && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                  <span>
                    This vehicle is currently marked unavailable by the fleet administrator.
                  </span>
                </div>
              )}

              {datesInvalid && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <span>Return date must be on or after the pickup date.</span>
                </div>
              )}

              {conflictingBooking && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                  <span>
                    Already reserved from {formatDisplayDate(conflictingBooking.pickupDate)} to{' '}
                    {formatDisplayDate(conflictingBooking.returnDate)}. Please select different
                    dates.
                  </span>
                </div>
              )}

              {/* Live Fare Breakdown */}
              <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>
                    Base Tariff ({Math.max(1, rentalDays)}{' '}
                    {Math.max(1, rentalDays) === 1 ? 'day' : 'days'} × {formatINR(car.pricePerDay)})
                  </span>
                  <span className="font-mono text-slate-900 tabular-nums">
                    {formatINR(fare.baseAmount)}
                  </span>
                </div>

                {fare.addonsAmount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Selected Add-ons</span>
                    <span className="font-mono text-slate-900 tabular-nums">
                      {formatINR(fare.addonsAmount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-slate-600">
                  <span>GST (18%)</span>
                  <span className="font-mono text-slate-900 tabular-nums">
                    {formatINR(fare.gstAmount)}
                  </span>
                </div>

                <div className="flex items-baseline justify-between border-t border-slate-200 pt-3">
                  <span className="font-semibold text-slate-950">Total Payable</span>
                  <span className="font-mono text-xl font-bold text-slate-950 tabular-nums">
                    {formatINR(fare.totalAmount)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={!canProceed}
                className="mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
              >
                <Check className="h-4 w-4" />
                {session ? 'Confirm Booking' : 'Sign In to Complete Booking'}
              </button>

              <p className="mt-2.5 text-center text-xs text-slate-500">
                {session
                  ? `Booking as ${session.name} (${session.email}). Saved directly to browser localStorage.`
                  : 'Your selected dates and add-ons will be preserved after signing in.'}
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
