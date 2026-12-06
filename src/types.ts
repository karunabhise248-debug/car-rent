export type CarCategory = 'Hatchback' | 'Sedan' | 'SUV';
export type FuelType = 'Petrol' | 'Diesel' | 'Hybrid';
export type TransmissionType = 'Manual' | 'Automatic';
export type UserRole = 'customer' | 'admin';
export type BookingStatus = 'Confirmed' | 'Completed' | 'Cancelled';
export type AppView = 'fleet' | 'bookings' | 'how-it-works' | 'admin' | 'auth';

export interface Car {
  id: string;
  brand: string;
  model: string;
  year: number;
  category: CarCategory;
  pricePerDay: number;
  fuelType: FuelType;
  transmission: TransmissionType;
  seats: number;
  mileage: string;
  luggageBags: number;
  city: string;
  registrationNumber: string;
  imageUrl: string;
  available: boolean;
  rating: number;
  description: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  createdAt: string;
}

export interface Session {
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
}

export interface BookingAddons {
  gps: boolean;
  childSeat: boolean;
  fullInsurance: boolean;
}

export interface Booking {
  id: string;
  carId: string;
  carName: string;
  carCategory: CarCategory;
  carImage: string;
  registrationNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupCity: string;
  pickupDate: string;
  returnDate: string;
  days: number;
  pricePerDay: number;
  addons: BookingAddons;
  baseAmount: number;
  addonsAmount: number;
  gstAmount: number;
  totalAmount: number;
  status: BookingStatus;
  createdAt: string;
}

export interface PendingBookingDraft {
  carId: string;
  pickupCity: string;
  pickupDate: string;
  returnDate: string;
  addons: BookingAddons;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}
