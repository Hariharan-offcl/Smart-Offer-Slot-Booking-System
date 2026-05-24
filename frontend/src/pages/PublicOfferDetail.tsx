import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import type { Offer } from '../services/types';
import { 
  Building, 
  Percent, 
  ArrowLeft, 
  Users, 
  Calendar,
  AlertTriangle,
  Loader2,
  FileText,
  BookmarkCheck,
  Sparkles
} from 'lucide-react';

export const PublicOfferDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [offer, setOffer] = useState<Offer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking Form State
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [peopleCount, setPeopleCount] = useState<number>(1);
  const [specialNote, setSpecialNote] = useState('');
  
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOfferDetails = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await api.get(`/offers/${id}`);
        setOffer(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load offer details.');
      } finally {
        setLoading(false);
      }
    };

    fetchOfferDetails();
  }, [id]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    let hours = parseInt(parts[0]);
    const minutes = parts[1];
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offer || !selectedSlotId) {
      setBookingError('Please select a valid booking slot.');
      return;
    }

    const slot = offer.slots.find(s => s.id === selectedSlotId);
    if (!slot) {
      setBookingError('Selected slot not found.');
      return;
    }

    const availableSeats = slot.capacity - slot.bookedCount;
    if (availableSeats <= 0) {
      setBookingError('This slot is already full.');
      return;
    }

    if (peopleCount <= 0) {
      setBookingError('Number of people must be at least 1.');
      return;
    }

    if (peopleCount > availableSeats) {
      setBookingError(`The chosen slot only has ${availableSeats} seats remaining.`);
      return;
    }

    setBookingLoading(true);
    setBookingError(null);

    try {
      const payload = {
        offerId: offer.id,
        slotId: selectedSlotId,
        customerName,
        customerPhone,
        customerEmail: customerEmail || null,
        peopleCount,
        specialNote: specialNote || null
      };

      const bookingResponse = await api.post('/bookings', payload);
      // Navigate to booking confirmation screen on success
      navigate(`/booking-confirmation/${bookingResponse.id}`);
    } catch (err: any) {
      setBookingError(err.message || 'Failed to complete the booking. Please check details or select another slot.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <Loader2 className="animate-spin text-teal-400" size={36} />
      </div>
    );
  }

  if (error || !offer) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl p-8 max-w-md text-center border-rose-500/20">
          <AlertTriangle className="text-rose-400 mx-auto mb-3" size={32} />
          <h3 className="text-xl font-bold text-slate-200">Deal Not Found</h3>
          <p className="text-slate-400 text-sm mt-2">{error || 'This offer does not exist or has been removed.'}</p>
          <Link to="/" className="premium-btn-primary mt-6 mx-auto">
            <ArrowLeft size={16} />
            Back to All Deals
          </Link>
        </div>
      </div>
    );
  }

  // Filter valid slots: Available status and unexpired date
  const activeSlots = offer.slots.filter(s => s.status === 'Available');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-teal-500/20 selection:text-teal-300 pb-16">
      {/* Top Header bar */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-teal-400 transition-colors py-2"
        >
          <ArrowLeft size={14} />
          Back to Promotional Board
        </Link>
      </div>

      {/* Hero Block */}
      <section className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left/Middle: Deal Details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Glass Card info */}
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-850 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 rounded-full blur-[80px] pointer-events-none" />
            
            <div className="space-y-6">
              {/* Category chip & Expiry */}
              <div className="flex flex-wrap justify-between items-center gap-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-950 border border-slate-850 px-3 py-1 rounded-lg">
                  {offer.category}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Active Period: {formatDate(offer.startDate)} – {formatDate(offer.endDate)}
                </span>
              </div>

              {/* Title & Description */}
              <div className="space-y-3">
                <h4 className="text-teal-400 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Building size={14} className="text-slate-500" />
                  {offer.businessName}
                </h4>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight leading-tight">{offer.title}</h1>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed pt-2">
                  {offer.description}
                </p>
              </div>

              {/* Pricing banner */}
              <div className="flex flex-wrap items-center gap-4 bg-slate-950/40 p-4 rounded-2xl border border-slate-900">
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Exclusive Promo Price</div>
                  <div className="text-3xl font-extrabold text-teal-400 mt-1">₹{offer.offerPrice}</div>
                </div>
                <div className="border-l border-slate-850 h-10 self-center hidden sm:block" />
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Original Rate</div>
                  <div className="text-lg font-bold text-slate-500 line-through mt-1">₹{offer.originalPrice}</div>
                </div>
                <div className="sm:ml-auto bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-xl px-3 py-1.5 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                  <Percent size={14} />
                  Save {offer.discountPercentage}%
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Slots Selector */}
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-slate-200 flex items-center gap-2">
              <Calendar size={18} className="text-teal-400" />
              1. Select a Booking Slot
            </h3>
            
            {activeSlots.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeSlots.map((slot) => {
                  const availableSeats = slot.capacity - slot.bookedCount;
                  const isSelected = selectedSlotId === slot.id;
                  
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => {
                        setSelectedSlotId(slot.id);
                        setPeopleCount(1); // Reset people count to 1 on slot change
                      }}
                      className={`
                        glass-card p-5 rounded-2xl border text-left flex flex-col justify-between transition-all duration-200 select-none
                        ${isSelected 
                          ? 'border-teal-500 bg-gradient-to-br from-teal-500/10 to-teal-500/5 text-slate-100 ring-1 ring-teal-500/35 shadow-lg shadow-teal-950/20' 
                          : 'border-slate-850 bg-slate-900/40 hover:border-slate-750 hover:bg-slate-900/60'
                        }
                      `}
                    >
                      <div>
                        <div className="flex justify-between items-center mb-3">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${isSelected ? 'bg-teal-500/20 text-teal-400' : 'bg-slate-950 text-slate-500'}`}>
                            Available
                          </span>
                          <span className="font-mono text-xs text-slate-400 font-semibold">
                            {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                          </span>
                        </div>
                        <h4 className="font-extrabold text-sm text-slate-200">{formatDate(slot.slotDate)}</h4>
                      </div>

                      <div className="flex justify-between items-center mt-5 pt-3 border-t border-slate-850/40 w-full text-xs font-semibold text-slate-500">
                        <span>Capacity: {slot.capacity} seats</span>
                        <span className={availableSeats < 5 ? 'text-amber-400 font-extrabold animate-pulse' : 'text-slate-400 font-bold'}>
                          {availableSeats} seats left
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="glass-card rounded-2xl border-dashed border-slate-700/80 p-8 text-center bg-slate-900/10">
                <Users size={32} className="text-slate-600 mx-auto mb-2" />
                <h4 className="font-bold text-slate-300">All Slots Fully Booked</h4>
                <p className="text-xs text-slate-500 mt-1">This campaign currently has no available booking slots.</p>
              </div>
            )}
          </div>

          {/* Terms & Location */}
          <div className="glass-card rounded-2xl p-6 border border-slate-850 space-y-4">
            <h3 className="font-bold text-base text-slate-200 flex items-center gap-2">
              <FileText size={16} className="text-indigo-400" />
              Campaign Policies & Booking Terms
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-medium bg-slate-950/40 p-4 rounded-xl border border-slate-900/60 whitespace-pre-line">
              {offer.termsAndConditions || 'No specific terms specified. Standard booking verification and slot cancellation rules apply. The maximum booking limit per phone is restricted.'}
            </p>
          </div>
        </div>

        {/* Right Panel: Booking Form Sidebar */}
        <aside className="lg:col-span-1">
          <div className="glass-card rounded-3xl p-6 border border-slate-850 sticky top-6 space-y-6">
            <h3 className="font-bold text-base text-slate-200 flex items-center gap-2">
              <BookmarkCheck size={18} className="text-teal-400" />
              2. Reserve Slot Seats
            </h3>

            {selectedSlotId ? (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                {bookingError && (
                  <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-start gap-2.5 animate-fade-in">
                    <AlertTriangle className="flex-shrink-0 text-rose-400 mt-0.5" size={16} />
                    <span className="leading-tight">{bookingError}</span>
                  </div>
                )}

                {/* Selected Slot summary */}
                <div className="bg-teal-500/5 border border-teal-500/10 rounded-xl p-3.5 text-xs text-slate-300">
                  <div className="font-bold text-teal-400">Selected Slot details</div>
                  <div className="mt-1.5 font-semibold text-slate-200">
                    {formatDate(offer.slots.find(s => s.id === selectedSlotId)?.slotDate || '')}
                  </div>
                  <div className="text-slate-400 mt-0.5 font-medium">
                    Time: {formatTime(offer.slots.find(s => s.id === selectedSlotId)?.startTime || '')} - {formatTime(offer.slots.find(s => s.id === selectedSlotId)?.endTime || '')}
                  </div>
                </div>

                {/* Customer Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full glass-input text-xs h-10"
                  />
                </div>

                {/* Customer Phone */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="Enter phone number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full glass-input text-xs h-10"
                  />
                  <span className="text-[9px] text-slate-500 font-medium block leading-none">
                    * Booking limit: Maximum {offer.maxBookingPerCustomer} booking per customer phone.
                  </span>
                </div>

                {/* Customer Email */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address (Optional)</label>
                  <input
                    type="email"
                    placeholder="Enter email address"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full glass-input text-xs h-10"
                  />
                </div>

                {/* People Count */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Number of People</label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={peopleCount <= 1}
                      onClick={() => setPeopleCount(peopleCount - 1)}
                      className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      -
                    </button>
                    <span className="w-10 text-center font-extrabold text-slate-200 text-sm">
                      {peopleCount}
                    </span>
                    <button
                      type="button"
                      disabled={peopleCount >= (offer.slots.find(s => s.id === selectedSlotId)?.capacity! - offer.slots.find(s => s.id === selectedSlotId)?.bookedCount!)}
                      onClick={() => setPeopleCount(peopleCount + 1)}
                      className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 font-bold transition-all disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Special Note */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Special Note (Optional)</label>
                  <textarea
                    rows={2}
                    placeholder="Any specific requests or requirements..."
                    value={specialNote}
                    onChange={(e) => setSpecialNote(e.target.value)}
                    className="w-full glass-input text-xs py-2 px-3 resize-none h-16"
                  />
                </div>

                {/* Submit Booking Button */}
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full premium-btn-primary h-11 text-xs font-bold uppercase tracking-wider mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {bookingLoading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Reserving...</span>
                    </div>
                  ) : (
                    'Confirm Reservation'
                  )}
                </button>
              </form>
            ) : (
              <div className="p-8 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-2xl bg-slate-950/20">
                <Sparkles size={24} className="mx-auto mb-2 text-slate-600 animate-bounce" />
                Select a booking slot on the left to unlock reservation details.
              </div>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
};
