import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import type { Booking } from '../services/types';
import { 
  CheckCircle, 
  Calendar, 
  Clock, 
  User, 
  Building, 
  Printer, 
  Tag, 
  ArrowLeft,
  Loader2,
  Users,
  AlertTriangle,
  QrCode
} from 'lucide-react';

export const BookingConfirmation: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBookingDetails = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await api.get(`/bookings/${id}`);
        setBooking(data);
      } catch (err: any) {
        setError(err.message || 'Failed to retrieve booking pass.');
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetails();
  }, [id]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long'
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

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <Loader2 className="animate-spin text-teal-400" size={36} />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl p-8 max-w-md text-center border-rose-500/20">
          <AlertTriangle className="text-rose-400 mx-auto mb-3" size={32} />
          <h3 className="text-xl font-bold text-slate-200">Retrieval Failed</h3>
          <p className="text-slate-400 text-sm mt-2">{error || 'Unable to retrieve your booking pass details.'}</p>
          <Link to="/" className="premium-btn-primary mt-6 mx-auto">
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-teal-500/20 selection:text-teal-300 flex items-center justify-center py-16 px-4 relative overflow-hidden">
      {/* Background Decorative Blur */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-teal-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-xl animate-fade-in relative z-10 print:bg-white print:text-black">
        {/* Success Checkmark Circle */}
        <div className="text-center mb-6 print:hidden">
          <div className="inline-flex w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 items-center justify-center mb-4">
            <CheckCircle size={32} className="animate-pulse" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">Booking Confirmed!</h2>
          <p className="text-slate-400 text-xs mt-1.5">Your promo slot reservation has been verified and registered.</p>
        </div>

        {/* Digital Pass Ticket Card */}
        <div className="glass-card rounded-3xl border border-slate-850 shadow-2xl relative overflow-hidden bg-gradient-to-b from-slate-900/80 to-slate-950/90 print:border-none print:shadow-none print:bg-white">
          
          {/* Ticket Header Stub */}
          <div className="p-6 sm:p-8 border-b-2 border-dashed border-slate-800/80 flex justify-between items-center bg-slate-900/30 print:border-b-2 print:border-slate-300">
            <div>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest print:text-slate-500">Booking Reference</div>
              <div className="text-2xl font-mono font-black text-slate-200 mt-1 print:text-slate-900">{booking.bookingReference}</div>
            </div>
            
            <div className="text-right">
              <span className="premium-badge bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-extrabold text-xs uppercase px-3 py-1 print:bg-white print:text-emerald-600 print:border-emerald-600">
                {booking.status}
              </span>
            </div>
          </div>

          {/* Ticket Body Content */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Offer Campaign Name */}
            <div className="flex gap-4">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-850 h-fit text-teal-400 print:bg-slate-100 print:text-teal-600">
                <Tag size={20} />
              </div>
              <div>
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider print:text-slate-500">Offer Booked</h4>
                <h3 className="text-lg font-bold text-slate-100 mt-1 leading-tight print:text-slate-900">{booking.offerTitle}</h3>
                <p className="text-xs text-slate-400 font-semibold mt-1 flex items-center gap-1 print:text-slate-600">
                  <Building size={12} className="text-slate-500" />
                  {booking.businessName}
                </p>
              </div>
            </div>

            {/* Grid for details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-950/30 p-5 rounded-2xl border border-slate-900/60 print:grid-cols-2 print:bg-slate-50 print:border-slate-200">
              {/* Date */}
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Slot Date</span>
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 print:text-slate-800">
                  <Calendar size={13} className="text-slate-500" />
                  {formatDate(booking.slotDate)}
                </span>
              </div>

              {/* Time */}
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Slot Duration</span>
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 print:text-slate-800">
                  <Clock size={13} className="text-slate-500" />
                  {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                </span>
              </div>

              {/* Customer */}
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Customer Name</span>
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 print:text-slate-800">
                  <User size={13} className="text-slate-500" />
                  {booking.customerName}
                </span>
              </div>

              {/* Seats */}
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Seats Reserved</span>
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 print:text-slate-800">
                  <Users size={13} className="text-slate-500" />
                  {booking.peopleCount} {booking.peopleCount > 1 ? 'People' : 'Person'}
                </span>
              </div>
            </div>

            {/* Special Note if any */}
            {booking.specialNote && (
              <div className="bg-slate-950/20 p-3 rounded-xl border border-slate-900/60 print:bg-white print:border-slate-100">
                <span className="text-[8px] font-bold text-slate-500 uppercase block tracking-wider mb-1">Your Special Note</span>
                <p className="text-xs text-slate-400 italic leading-tight print:text-slate-700">"{booking.specialNote}"</p>
              </div>
            )}

            {/* QR Mock code */}
            <div className="border-t border-slate-850/60 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 print:border-t print:border-slate-300">
              <div className="text-center sm:text-left space-y-1">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Verification instructions</span>
                <p className="text-[11px] text-slate-400 leading-normal max-w-xs font-medium print:text-slate-600">
                  Show this digital booking ticket pass on your phone when arriving at the venue. Enjoy your exclusive offer!
                </p>
              </div>
              <div className="shrink-0 p-2.5 rounded-xl bg-slate-950 border border-slate-850 flex items-center justify-center text-teal-400 shadow-inner print:bg-slate-100 print:text-slate-900">
                <QrCode size={56} className="opacity-95" />
              </div>
            </div>
          </div>
        </div>

        {/* Buttons Controls */}
        <div className="flex items-center gap-3 justify-center mt-8 print:hidden">
          <button
            onClick={handlePrint}
            className="premium-btn-secondary py-2.5 text-xs font-bold uppercase tracking-wider"
          >
            <Printer size={14} />
            Print Pass
          </button>

          <Link
            to="/"
            className="premium-btn-primary py-2.5 text-xs font-bold uppercase tracking-wider"
          >
            Browse More Deals
          </Link>
        </div>
      </div>
    </div>
  );
};
