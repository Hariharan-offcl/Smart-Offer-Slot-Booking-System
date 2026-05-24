export interface Business {
  id: string;
  name: string;
  businessType: string;
  ownerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  logoUrl?: string;
  openingTime: string; // "hh:mm:ss"
  closingTime: string; // "hh:mm:ss"
}

export type OfferStatus = 'Draft' | 'Active' | 'Paused' | 'Expired' | 'Cancelled';
export type SlotStatus = 'Available' | 'Full' | 'Closed' | 'Expired' | 'Cancelled';
export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed' | 'NoShow';

export interface Slot {
  id: string;
  offerId: string;
  slotDate: string;
  startTime: string; // "hh:mm:ss"
  endTime: string; // "hh:mm:ss"
  capacity: number;
  bookedCount: number;
  availableCount: number;
  status: SlotStatus;
  version: string;
}

export interface Offer {
  id: string;
  businessId: string;
  businessName: string;
  title: string;
  description: string;
  category: string;
  originalPrice: number;
  offerPrice: number;
  discountPercentage: number;
  startDate: string;
  endDate: string;
  maxBookingPerCustomer: number;
  termsAndConditions: string;
  status: OfferStatus;
  createdAt: string;
  updatedAt: string;
  slots: Slot[];
}

export interface Booking {
  id: string;
  bookingReference: string;
  offerId: string;
  offerTitle: string;
  slotId: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  peopleCount: number;
  specialNote?: string;
  status: BookingStatus;
  createdAt: string;
  businessName: string;
}

export interface RecentBooking {
  id: string;
  bookingReference: string;
  customerName: string;
  offerName: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  peopleCount: number;
  status: string;
}

export interface DashboardSummary {
  totalOffers: number;
  activeOffers: number;
  totalBookings: number;
  todaysBookings: number;
  totalCapacity: number;
  bookedSeats: number;
  availableSeats: number;
  conversionRate: number;
  recentBookings: RecentBooking[];
}
