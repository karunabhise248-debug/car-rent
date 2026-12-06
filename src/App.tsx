import { CheckCircle2, Info, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AuthView } from './components/AuthView';
import { CarBookingModal } from './components/CarBookingModal';
import { HowItWorksView } from './components/HowItWorksView';
import { MyBookingsView } from './components/MyBookingsView';
import { Navbar } from './components/Navbar';
import { ReceiptModal } from './components/ReceiptModal';
import { ShowroomView } from './components/ShowroomView';
import {
  AppView,
  Booking,
  BookingStatus,
  Car,
  PendingBookingDraft,
  Session,
  ToastMessage,
  User,
} from './types';
import {
  calculateFareBreakdown,
  calculateRentalDays,
  generateBookingId,
  initializeAndLoadStorage,
  resetAllDemoData,
  saveBookings,
  saveCars,
  saveSession,
  saveUsers,
  toISODate,
} from './utils/storage';

export default function App() {
  const [cars, setCars] = useState<Car[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const [activeView, setActiveView] = useState<AppView>('fleet');
  const [searchPickupDate, setSearchPickupDate] = useState(() => toISODate(1));
  const [searchReturnDate, setSearchReturnDate] = useState(() => toISODate(3));

  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [selectedPickupCity, setSelectedPickupCity] = useState<string>('');
  const [pendingDraft, setPendingDraft] = useState<PendingBookingDraft | null>(null);
  const [receiptBooking, setReceiptBooking] = useState<Booking | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const data = initializeAndLoadStorage();
    setCars(data.cars);
    setUsers(data.users);
    setBookings(data.bookings);
    setSession(data.session);
    setHydrated(true);
  }, []);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCar = (car: Car, pickupCity?: string) => {
    setSelectedCar(car);
    setSelectedPickupCity(pickupCity || car.city);
  };

  const handleRequireAuthForBooking = (draft: PendingBookingDraft) => {
    setPendingDraft(draft);
    setSelectedCar(null);
    setActiveView('auth');
    pushToast('Sign in or create an account to confirm your booking.', 'info');
  };

  const handleConfirmBooking = (draft: PendingBookingDraft, activeSession?: Session) => {
    const currentSession = activeSession || session;
    if (!currentSession) return;

    const targetCar = cars.find((c) => c.id === draft.carId);
    if (!targetCar) return;

    const days = Math.max(1, calculateRentalDays(draft.pickupDate, draft.returnDate));
    const fare = calculateFareBreakdown(targetCar.pricePerDay, days, draft.addons);

    const newBooking: Booking = {
      id: generateBookingId(),
      carId: targetCar.id,
      carName: `${targetCar.brand} ${targetCar.model}`,
      carCategory: targetCar.category,
      carImage: targetCar.imageUrl,
      registrationNumber: targetCar.registrationNumber,
      userId: currentSession.userId,
      customerName: currentSession.name,
      customerEmail: currentSession.email,
      customerPhone: currentSession.phone,
      pickupCity: draft.pickupCity,
      pickupDate: draft.pickupDate,
      returnDate: draft.returnDate,
      days,
      pricePerDay: targetCar.pricePerDay,
      addons: draft.addons,
      baseAmount: fare.baseAmount,
      addonsAmount: fare.addonsAmount,
      gstAmount: fare.gstAmount,
      totalAmount: fare.totalAmount,
      status: 'Confirmed',
      createdAt: toISODate(0),
    };

    const nextBookings = [newBooking, ...bookings];
    setBookings(nextBookings);
    saveBookings(nextBookings);
    setSelectedCar(null);
    setPendingDraft(null);
    setReceiptBooking(newBooking);
    pushToast(`Booking ${newBooking.id} confirmed and saved.`);
  };

  const handleLoginSuccess = (nextSession: Session) => {
    setSession(nextSession);
    saveSession(nextSession);
    pushToast(`Welcome back, ${nextSession.name}.`);

    if (pendingDraft) {
      const carToResume = cars.find((c) => c.id === pendingDraft.carId) || null;
      setActiveView('fleet');
      if (carToResume) {
        setSelectedCar(carToResume);
        setSelectedPickupCity(pendingDraft.pickupCity);
      }
      return;
    }

    setActiveView(nextSession.role === 'admin' ? 'admin' : 'fleet');
  };

  const handleRegisterSuccess = (newUser: User, nextSession: Session) => {
    const nextUsers = [...users, newUser];
    setUsers(nextUsers);
    saveUsers(nextUsers);
    setSession(nextSession);
    saveSession(nextSession);
    pushToast(`Account created for ${newUser.name}.`);

    if (pendingDraft) {
      const carToResume = cars.find((c) => c.id === pendingDraft.carId) || null;
      setActiveView('fleet');
      if (carToResume) {
        setSelectedCar(carToResume);
        setSelectedPickupCity(pendingDraft.pickupCity);
      }
      return;
    }

    setActiveView('fleet');
  };

  const handleLogout = () => {
    setSession(null);
    saveSession(null);
    if (activeView === 'admin') {
      setActiveView('fleet');
    }
    pushToast('You have been signed out.', 'info');
  };

  const handleSwitchToDemoAdmin = () => {
    const adminUser = users.find((u) => u.role === 'admin');
    if (!adminUser) {
      setActiveView('auth');
      return;
    }
    const adminSession: Session = {
      userId: adminUser.id,
      name: adminUser.name,
      email: adminUser.email,
      phone: adminUser.phone,
      role: 'admin',
    };
    setSession(adminSession);
    saveSession(adminSession);
    setActiveView('admin');
    pushToast(`Signed in as Demo Admin (${adminUser.name}).`);
  };

  const handleCancelBooking = (bookingId: string) => {
    const nextBookings = bookings.map((b) =>
      b.id === bookingId ? { ...b, status: 'Cancelled' as BookingStatus } : b
    );
    setBookings(nextBookings);
    saveBookings(nextBookings);
    pushToast(`Booking ${bookingId} has been cancelled.`, 'info');
  };

  const handleSaveCar = (savedCar: Car) => {
    const exists = cars.some((c) => c.id === savedCar.id);
    const nextCars = exists
      ? cars.map((c) => (c.id === savedCar.id ? savedCar : c))
      : [savedCar, ...cars];
    setCars(nextCars);
    saveCars(nextCars);
    pushToast(
      exists
        ? `Updated ${savedCar.brand} ${savedCar.model}.`
        : `Added ${savedCar.brand} ${savedCar.model} to fleet.`
    );
  };

  const handleDeleteCar = (carId: string) => {
    const target = cars.find((c) => c.id === carId);
    const nextCars = cars.filter((c) => c.id !== carId);
    setCars(nextCars);
    saveCars(nextCars);
    pushToast(
      target ? `Removed ${target.brand} ${target.model} from fleet.` : 'Vehicle removed.',
      'info'
    );
  };

  const handleToggleCarAvailability = (carId: string) => {
    const nextCars = cars.map((c) => (c.id === carId ? { ...c, available: !c.available } : c));
    setCars(nextCars);
    saveCars(nextCars);
    pushToast('Vehicle availability updated.', 'info');
  };

  const handleUpdateBookingStatus = (bookingId: string, status: BookingStatus) => {
    const nextBookings = bookings.map((b) => (b.id === bookingId ? { ...b, status } : b));
    setBookings(nextBookings);
    saveBookings(nextBookings);
    pushToast(`Booking ${bookingId} marked as ${status}.`);
  };

  const handleDeleteBooking = (bookingId: string) => {
    const nextBookings = bookings.filter((b) => b.id !== bookingId);
    setBookings(nextBookings);
    saveBookings(nextBookings);
    pushToast(`Booking ${bookingId} deleted.`, 'info');
  };

  const handleResetDemoData = () => {
    const fresh = resetAllDemoData();
    setCars(fresh.cars);
    setUsers(fresh.users);
    setBookings(fresh.bookings);
    pushToast('Demo fleet, bookings, and accounts restored in localStorage.');
  };

  const userActiveBookingCount = session
    ? bookings.filter((b) => b.userId === session.userId && b.status === 'Confirmed').length
    : 0;

  if (!hydrated) {
    return <div className="min-h-screen bg-white" />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar
        activeView={activeView}
        session={session}
        activeBookingCount={userActiveBookingCount}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {activeView === 'fleet' && (
          <ShowroomView
            cars={cars}
            searchPickupDate={searchPickupDate}
            searchReturnDate={searchReturnDate}
            onDatesChange={(pickup, ret) => {
              setSearchPickupDate(pickup);
              setSearchReturnDate(ret);
            }}
            onSelectCar={handleSelectCar}
            onOpenHowItWorks={() => handleNavigate('how-it-works')}
          />
        )}

        {activeView === 'bookings' && (
          <MyBookingsView
            session={session}
            bookings={bookings}
            onNavigateAuth={() => handleNavigate('auth')}
            onNavigateFleet={() => handleNavigate('fleet')}
            onOpenReceipt={(b) => setReceiptBooking(b)}
            onCancelBooking={handleCancelBooking}
          />
        )}

        {activeView === 'how-it-works' && (
          <HowItWorksView
            onBrowseFleet={() => handleNavigate('fleet')}
            onOpenAdmin={() => handleNavigate('admin')}
          />
        )}

        {activeView === 'auth' && (
          <AuthView
            users={users}
            hasPendingBooking={Boolean(pendingDraft)}
            onLoginSuccess={handleLoginSuccess}
            onRegisterSuccess={handleRegisterSuccess}
            onCancel={() => {
              setPendingDraft(null);
              handleNavigate('fleet');
            }}
          />
        )}

        {activeView === 'admin' && (
          <AdminDashboardView
            session={session}
            cars={cars}
            bookings={bookings}
            users={users}
            onSwitchToDemoAdmin={handleSwitchToDemoAdmin}
            onNavigateAuth={() => handleNavigate('auth')}
            onSaveCar={handleSaveCar}
            onDeleteCar={handleDeleteCar}
            onToggleCarAvailability={handleToggleCarAvailability}
            onUpdateBookingStatus={handleUpdateBookingStatus}
            onDeleteBooking={handleDeleteBooking}
            onOpenReceipt={(b) => setReceiptBooking(b)}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-[var(--font-display)] text-sm font-bold text-slate-950">
              SwiftDrive
            </span>
            <span aria-hidden="true">·</span>
            <span>Self-Drive Car Rentals across Mumbai, Pune, Bengaluru, Delhi NCR &amp; Hyderabad</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('fleet')}
              className="cursor-pointer hover:text-slate-900"
            >
              Fleet
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('bookings')}
              className="cursor-pointer hover:text-slate-900"
            >
              My Bookings
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('how-it-works')}
              className="cursor-pointer hover:text-slate-900"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('admin')}
              className="cursor-pointer hover:text-slate-900"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>

      {selectedCar && (
        <CarBookingModal
          car={selectedCar}
          bookings={bookings}
          session={session}
          initialPickupCity={
            pendingDraft && pendingDraft.carId === selectedCar.id
              ? pendingDraft.pickupCity
              : selectedPickupCity || selectedCar.city
          }
          initialPickupDate={
            pendingDraft && pendingDraft.carId === selectedCar.id
              ? pendingDraft.pickupDate
              : searchPickupDate
          }
          initialReturnDate={
            pendingDraft && pendingDraft.carId === selectedCar.id
              ? pendingDraft.returnDate
              : searchReturnDate
          }
          initialAddons={
            pendingDraft && pendingDraft.carId === selectedCar.id
              ? pendingDraft.addons
              : undefined
          }
          onClose={() => {
            setSelectedCar(null);
            setPendingDraft(null);
          }}
          onRequireAuth={handleRequireAuthForBooking}
          onConfirmBooking={(draft) => handleConfirmBooking(draft)}
        />
      )}

      {receiptBooking && (
        <ReceiptModal
          booking={receiptBooking}
          onClose={() => setReceiptBooking(null)}
          onViewAllBookings={
            activeView !== 'bookings'
              ? () => {
                  setReceiptBooking(null);
                  handleNavigate('bookings');
                }
              : undefined
          }
        />
      )}

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="no-print fixed right-4 bottom-4 z-50 flex flex-col gap-2 sm:right-6 sm:bottom-6"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-950 px-4 py-3 text-xs font-medium text-white shadow-lg"
            >
              {toast.tone === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <Info className="h-4 w-4 shrink-0 text-blue-400" />
              )}
              <span>{toast.text}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                aria-label="Dismiss notification"
                className="ml-1 cursor-pointer text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
