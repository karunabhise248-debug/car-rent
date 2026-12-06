import { Booking, BookingAddons, Car, Session, User } from '../types';

export const STORAGE_KEYS = {
  CARS: 'swiftdrive_cars',
  USERS: 'swiftdrive_users',
  BOOKINGS: 'swiftdrive_bookings',
  SESSION: 'swiftdrive_session',
} as const;

export const ADDON_RATES = {
  gps: { label: 'GPS Navigation Kit', dailyRate: 250 },
  childSeat: { label: 'Child Safety Seat', dailyRate: 300 },
  fullInsurance: { label: 'Zero-Dep Insurance Cover', dailyRate: 500 },
} as const;

export const GST_RATE = 0.18;

export const CITIES = ['Mumbai', 'Pune', 'Bengaluru', 'Delhi NCR', 'Hyderabad'] as const;

export const HERO_SHOWROOM_IMAGE = '/src/assets/images/hero_showroom_suv_1796573841124.jpg';

export const IMAGE_PRESETS = [
  {
    label: 'Red Compact Hatchback',
    url: '/src/assets/images/car_hatchback_swift_1796573841410.jpg',
    category: 'Hatchback' as const,
  },
  {
    label: 'White Premium Hatchback',
    url: '/src/assets/images/car_hatchback_i20_1796573843363.jpg',
    category: 'Hatchback' as const,
  },
  {
    label: 'Silver Executive Sedan',
    url: '/src/assets/images/car_sedan_city_1796573843759.jpg',
    category: 'Sedan' as const,
  },
  {
    label: 'Cobalt Blue Fastback Sedan',
    url: '/src/assets/images/car_sedan_verna_1796573844411.jpg',
    category: 'Sedan' as const,
  },
  {
    label: 'Graphite 7-Seater SUV',
    url: '/src/assets/images/car_suv_xuv700_1796573844960.jpg',
    category: 'SUV' as const,
  },
  {
    label: 'Silver Hybrid Family SUV',
    url: '/src/assets/images/hero_showroom_suv_1796573841124.jpg',
    category: 'SUV' as const,
  },
];

export function toISODate(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createSeedCars(): Car[] {
  return [
    {
      id: 'car-swift-01',
      brand: 'Maruti Suzuki',
      model: 'Swift ZXi+',
      year: 2025,
      category: 'Hatchback',
      pricePerDay: 1450,
      fuelType: 'Petrol',
      transmission: 'Manual',
      seats: 5,
      mileage: '22.4 km/l',
      luggageBags: 2,
      city: 'Pune',
      registrationNumber: 'MH 12 TR 4821',
      imageUrl: '/src/assets/images/car_hatchback_swift_1796573841410.jpg',
      available: true,
      rating: 4.8,
      description:
        'Agile city hatchback with wireless Apple CarPlay, dual airbags, reverse parking camera, and light steering ideal for urban traffic and weekend getaways.',
    },
    {
      id: 'car-i20-02',
      brand: 'Hyundai',
      model: 'i20 Asta (O)',
      year: 2025,
      category: 'Hatchback',
      pricePerDay: 1850,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      mileage: '19.6 km/l',
      luggageBags: 3,
      city: 'Mumbai',
      registrationNumber: 'MH 01 EQ 9104',
      imageUrl: '/src/assets/images/car_hatchback_i20_1796573843363.jpg',
      available: true,
      rating: 4.7,
      description:
        'Spacious premium hatchback equipped with smooth IVT automatic gearbox, Bose sound system, electric sunroof, and rear AC vents.',
    },
    {
      id: 'car-city-03',
      brand: 'Honda',
      model: 'City ZX CVT',
      year: 2025,
      category: 'Sedan',
      pricePerDay: 2500,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      mileage: '18.4 km/l',
      luggageBags: 4,
      city: 'Bengaluru',
      registrationNumber: 'KA 03 MN 6420',
      imageUrl: '/src/assets/images/car_sedan_city_1796573843759.jpg',
      available: true,
      rating: 4.9,
      description:
        'Refined executive sedan offering best-in-class rear legroom, Honda Sensing safety suite, 506-litre boot capacity, and effortless expressway cruising.',
    },
    {
      id: 'car-verna-04',
      brand: 'Hyundai',
      model: 'Verna SX Turbo',
      year: 2026,
      category: 'Sedan',
      pricePerDay: 2750,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      mileage: '20.0 km/l',
      luggageBags: 4,
      city: 'Delhi NCR',
      registrationNumber: 'DL 8C BF 3319',
      imageUrl: '/src/assets/images/car_sedan_verna_1796573844411.jpg',
      available: true,
      rating: 4.8,
      description:
        'Crisp turbocharged fastback sedan featuring ventilated front seats, 7-speed DCT transmission, digital cockpit display, and confident highway dynamics.',
    },
    {
      id: 'car-xuv700-05',
      brand: 'Mahindra',
      model: 'XUV700 AX7',
      year: 2025,
      category: 'SUV',
      pricePerDay: 3600,
      fuelType: 'Diesel',
      transmission: 'Automatic',
      seats: 7,
      mileage: '16.5 km/l',
      luggageBags: 5,
      city: 'Pune',
      registrationNumber: 'MH 14 KD 7752',
      imageUrl: '/src/assets/images/car_suv_xuv700_1796573844960.jpg',
      available: true,
      rating: 4.9,
      description:
        'Powerful 7-seater highway SUV with panoramic skyroof, dual-zone climate control, 360-degree camera, and plush three-row family seating.',
    },
    {
      id: 'car-hycross-06',
      brand: 'Toyota',
      model: 'Innova Hycross ZX',
      year: 2026,
      category: 'SUV',
      pricePerDay: 4200,
      fuelType: 'Hybrid',
      transmission: 'Automatic',
      seats: 7,
      mileage: '23.2 km/l',
      luggageBags: 6,
      city: 'Mumbai',
      registrationNumber: 'MH 02 GJ 5088',
      imageUrl: '/src/assets/images/hero_showroom_suv_1796573841124.jpg',
      available: true,
      rating: 5.0,
      description:
        'Self-charging strong hybrid 7-seater designed for long intercity road trips, featuring Ottoman captain seats, whisper-quiet cabin, and exceptional fuel economy.',
    },
  ];
}

export function createSeedUsers(): User[] {
  return [
    {
      id: 'user-customer-1',
      name: 'Aarav Sharma',
      email: 'aarav@example.com',
      phone: '+91 98204 51230',
      password: 'customer123',
      role: 'customer',
      createdAt: toISODate(-30),
    },
    {
      id: 'user-admin-1',
      name: 'Priya Deshmukh',
      email: 'admin@swiftdrive.in',
      phone: '+91 98112 77090',
      password: 'admin123',
      role: 'admin',
      createdAt: toISODate(-90),
    },
  ];
}

export function createSeedBookings(): Booking[] {
  const upcomingPickup = toISODate(4);
  const upcomingReturn = toISODate(7);
  const pastPickup = toISODate(-16);
  const pastReturn = toISODate(-14);

  return [
    {
      id: 'SD-2026-4821',
      carId: 'car-city-03',
      carName: 'Honda City ZX CVT',
      carCategory: 'Sedan',
      carImage: '/src/assets/images/car_sedan_city_1796573843759.jpg',
      registrationNumber: 'KA 03 MN 6420',
      userId: 'user-customer-1',
      customerName: 'Aarav Sharma',
      customerEmail: 'aarav@example.com',
      customerPhone: '+91 98204 51230',
      pickupCity: 'Bengaluru',
      pickupDate: upcomingPickup,
      returnDate: upcomingReturn,
      days: 3,
      pricePerDay: 2500,
      addons: { gps: true, childSeat: false, fullInsurance: true },
      baseAmount: 7500,
      addonsAmount: 2250,
      gstAmount: 1755,
      totalAmount: 11505,
      status: 'Confirmed',
      createdAt: toISODate(-1),
    },
    {
      id: 'SD-2026-3910',
      carId: 'car-swift-01',
      carName: 'Maruti Suzuki Swift ZXi+',
      carCategory: 'Hatchback',
      carImage: '/src/assets/images/car_hatchback_swift_1796573841410.jpg',
      registrationNumber: 'MH 12 TR 4821',
      userId: 'user-customer-1',
      customerName: 'Aarav Sharma',
      customerEmail: 'aarav@example.com',
      customerPhone: '+91 98204 51230',
      pickupCity: 'Pune',
      pickupDate: pastPickup,
      returnDate: pastReturn,
      days: 2,
      pricePerDay: 1450,
      addons: { gps: false, childSeat: false, fullInsurance: false },
      baseAmount: 2900,
      addonsAmount: 0,
      gstAmount: 522,
      totalAmount: 3422,
      status: 'Completed',
      createdAt: toISODate(-18),
    },
  ];
}

function safeReadJSON<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteJSON<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or restricted
  }
}

export function initializeAndLoadStorage(): {
  cars: Car[];
  users: User[];
  bookings: Booking[];
  session: Session | null;
} {
  let cars = safeReadJSON<Car[]>(STORAGE_KEYS.CARS);
  if (!cars || !Array.isArray(cars)) {
    cars = createSeedCars();
    safeWriteJSON(STORAGE_KEYS.CARS, cars);
  }

  let users = safeReadJSON<User[]>(STORAGE_KEYS.USERS);
  if (!users || !Array.isArray(users) || users.length === 0) {
    users = createSeedUsers();
    safeWriteJSON(STORAGE_KEYS.USERS, users);
  }

  let bookings = safeReadJSON<Booking[]>(STORAGE_KEYS.BOOKINGS);
  if (!bookings || !Array.isArray(bookings)) {
    bookings = createSeedBookings();
    safeWriteJSON(STORAGE_KEYS.BOOKINGS, bookings);
  }

  const session = safeReadJSON<Session>(STORAGE_KEYS.SESSION);

  return { cars, users, bookings, session };
}

export function saveCars(cars: Car[]): void {
  safeWriteJSON(STORAGE_KEYS.CARS, cars);
}

export function saveUsers(users: User[]): void {
  safeWriteJSON(STORAGE_KEYS.USERS, users);
}

export function saveBookings(bookings: Booking[]): void {
  safeWriteJSON(STORAGE_KEYS.BOOKINGS, bookings);
}

export function saveSession(session: Session | null): void {
  try {
    if (!session) {
      window.localStorage.removeItem(STORAGE_KEYS.SESSION);
    } else {
      window.localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    }
  } catch {
    // Ignore storage error
  }
}

export function resetAllDemoData(): {
  cars: Car[];
  users: User[];
  bookings: Booking[];
} {
  const cars = createSeedCars();
  const users = createSeedUsers();
  const bookings = createSeedBookings();
  saveCars(cars);
  saveUsers(users);
  saveBookings(bookings);
  return { cars, users, bookings };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function calculateRentalDays(pickupDate: string, returnDate: string): number {
  if (!pickupDate || !returnDate) return 0;
  const start = new Date(`${pickupDate}T00:00:00`);
  const end = new Date(`${returnDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diffMs = end.getTime() - start.getTime();
  if (diffMs < 0) return -1;
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays);
}

export function findConflictingBooking(
  bookings: Booking[],
  carId: string,
  pickupDate: string,
  returnDate: string
): Booking | null {
  if (!pickupDate || !returnDate) return null;
  for (const booking of bookings) {
    if (booking.carId !== carId || booking.status !== 'Confirmed') continue;
    // Standard inclusive range overlap check
    if (pickupDate <= booking.returnDate && returnDate >= booking.pickupDate) {
      return booking;
    }
  }
  return null;
}

export function calculateFareBreakdown(
  pricePerDay: number,
  days: number,
  addons: BookingAddons
): {
  baseAmount: number;
  addonsAmount: number;
  gstAmount: number;
  totalAmount: number;
} {
  const safeDays = Math.max(1, days);
  const baseAmount = pricePerDay * safeDays;
  const dailyAddons =
    (addons.gps ? ADDON_RATES.gps.dailyRate : 0) +
    (addons.childSeat ? ADDON_RATES.childSeat.dailyRate : 0) +
    (addons.fullInsurance ? ADDON_RATES.fullInsurance.dailyRate : 0);
  const addonsAmount = dailyAddons * safeDays;
  const subtotal = baseAmount + addonsAmount;
  const gstAmount = Math.round(subtotal * GST_RATE);
  const totalAmount = subtotal + gstAmount;
  return { baseAmount, addonsAmount, gstAmount, totalAmount };
}

export function generateBookingId(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `SD-${year}-${suffix}`;
}
