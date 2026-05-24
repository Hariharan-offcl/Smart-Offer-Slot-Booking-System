import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { api } from '../services/api';
import type { Offer, Slot } from '../services/types';
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  Trash2, 
  Clock, 
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

export const AdminOfferForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = id !== undefined && id !== 'new';
  const navigate = useNavigate();

  // Offer fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Gym');
  const [originalPrice, setOriginalPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [maxBooking, setMaxBooking] = useState('1');
  const [terms, setTerms] = useState('');
  const [status, setStatus] = useState<'Draft' | 'Active' | 'Paused' | 'Expired' | 'Cancelled'>('Draft');

  // Slots fields (for creating a slot)
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotDate, setSlotDate] = useState('');
  const [slotStartTime, setSlotStartTime] = useState('10:00');
  const [slotEndTime, setSlotEndTime] = useState('11:00');
  const [slotCapacity, setSlotCapacity] = useState('10');

  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slotError, setSlotError] = useState<string | null>(null);

  // Auto calculate discount percentage
  const orig = parseFloat(originalPrice);
  const off = parseFloat(offerPrice);
  const discountPercent = (orig > 0 && off >= 0 && off < orig) 
    ? Math.round(((orig - off) / orig) * 100) 
    : 0;

  useEffect(() => {
    if (isEdit && id) {
      const fetchOfferDetails = async () => {
        try {
          setLoading(true);
          const data: Offer = await api.get(`/offers/${id}`);
          setTitle(data.title);
          setDescription(data.description);
          setCategory(data.category);
          setOriginalPrice(data.originalPrice.toString());
          setOfferPrice(data.offerPrice.toString());
          setStartDate(data.startDate.split('T')[0]);
          setEndDate(data.endDate.split('T')[0]);
          setMaxBooking(data.maxBookingPerCustomer.toString());
          setTerms(data.termsAndConditions);
          setStatus(data.status);
          setSlots(data.slots || []);
        } catch (err: any) {
          setError(err.message || 'Failed to load offer details.');
        } finally {
          setLoading(false);
        }
      };

      fetchOfferDetails();
    }
  }, [isEdit, id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (off >= orig) {
      setError('Offer price must be strictly less than original price.');
      return;
    }

    setLoading(true);
    setError(null);

    // Business ID hardcoded to the default seeded one for easy demo
    const businessId = '00000000-0000-0000-0000-000000000002';

    const payload = {
      businessId,
      title,
      description,
      category,
      originalPrice: orig,
      offerPrice: off,
      discountPercentage: discountPercent,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      maxBookingPerCustomer: parseInt(maxBooking),
      termsAndConditions: terms,
      status
    };

    try {
      if (isEdit && id) {
        await api.put(`/offers/${id}`, payload);
      } else {
        const response = await api.post('/offers', payload);
        navigate(`/admin/offers/${response.id}`);
        return;
      }
      alert('Offer details saved successfully.');
    } catch (err: any) {
      setError(err.message || 'Failed to save offer details.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEdit || !id) return;

    if (!slotDate || !slotStartTime || !slotEndTime || !slotCapacity) {
      setSlotError('Please fill in all slot fields.');
      return;
    }

    setSlotsLoading(true);
    setSlotError(null);

    const payload = {
      offerId: id,
      slotDate: new Date(slotDate).toISOString(),
      startTime: `${slotStartTime}:00`,
      endTime: `${slotEndTime}:00`,
      capacity: parseInt(slotCapacity)
    };

    try {
      const response = await api.post('/slots', payload);
      setSlots([...slots, response]);
      // Reset form
      setSlotDate('');
      setSlotStartTime('10:00');
      setSlotEndTime('11:00');
      setSlotCapacity('10');
    } catch (err: any) {
      setSlotError(err.message || 'Failed to add slot.');
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    if (!window.confirm('Delete this slot? Active bookings on this slot will remain but cannot be modified.')) {
      return;
    }

    try {
      await api.delete(`/slots/${slotId}`);
      setSlots(slots.filter(s => s.id !== slotId));
    } catch (err: any) {
      alert(err.message || 'Failed to delete slot.');
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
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

  return (
    <AdminLayout>
      <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
        {/* Back header */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/admin/offers')}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-100">
              {isEdit ? 'Edit Offer Campaign' : 'Create Offer Campaign'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEdit ? 'Update offer parameters and manage bookable time slots' : 'Publish a new slot-based promotional pricing offer'}
            </p>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center gap-3 animate-fade-in">
            <AlertTriangle className="flex-shrink-0 text-rose-400" size={18} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="h-[40vh] flex items-center justify-center">
            <Loader2 className="animate-spin text-teal-400" size={32} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Offer Form Details */}
            <div className="lg:col-span-2 glass-card rounded-2xl p-6 lg:p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Offer Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Afternoon Gym Trial Special"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full glass-input"
                      required
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description</label>
                    <textarea
                      placeholder="Explain details of this offer to customers..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                      className="w-full glass-input resize-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Business Type Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full glass-input"
                    >
                      <option value="Restaurant">Restaurant</option>
                      <option value="Gym">Gym</option>
                      <option value="Salon">Salon</option>
                      <option value="Clinic">Clinic</option>
                      <option value="Coaching">Coaching</option>
                      <option value="Turf">Turf</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Offer Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full glass-input text-teal-400 font-semibold"
                    >
                      <option value="Draft" className="text-slate-400">Draft</option>
                      <option value="Active" className="text-emerald-400">Active</option>
                      <option value="Paused" className="text-amber-400">Paused</option>
                      <option value="Expired" className="text-rose-400">Expired</option>
                      <option value="Cancelled" className="text-rose-500">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Original Price (₹)</label>
                    <input
                      type="number"
                      placeholder="499"
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(e.target.value)}
                      className="w-full glass-input font-bold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Offer Price (₹)</label>
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="99"
                        value={offerPrice}
                        onChange={(e) => setOfferPrice(e.target.value)}
                        className="w-full glass-input font-bold text-teal-400 pr-16"
                        required
                      />
                      {discountPercent > 0 && (
                        <div className="absolute right-3 inset-y-0 flex items-center">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-400 border border-teal-500/20">
                            {discountPercent}% OFF
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Start Date</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full glass-input font-semibold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">End Date (Expiry)</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full glass-input font-semibold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Booking Limit (Per Customer)</label>
                    <input
                      type="number"
                      placeholder="1"
                      min="1"
                      value={maxBooking}
                      onChange={(e) => setMaxBooking(e.target.value)}
                      className="w-full glass-input"
                      required
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Terms and Conditions</label>
                    <textarea
                      placeholder="Enter terms of booking, e.g. Valid on weekdays only, 1 reservation per mobile number..."
                      value={terms}
                      onChange={(e) => setTerms(e.target.value)}
                      rows={2}
                      className="w-full glass-input resize-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="premium-btn-primary w-full h-12 text-base"
                >
                  <Save size={18} />
                  Save Offer Details
                </button>
              </form>
            </div>

            {/* Slots Management Container */}
            <div className="space-y-6">
              <div className="glass-card rounded-2xl p-6">
                <h3 className="font-bold text-lg text-slate-200 flex items-center gap-2 mb-4">
                  <Clock size={18} className="text-teal-400" />
                  Slot Generator
                </h3>

                {isEdit ? (
                  <form onSubmit={handleAddSlot} className="space-y-4">
                    {slotError && (
                      <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                        {slotError}
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">Slot Date</label>
                      <input
                        type="date"
                        value={slotDate}
                        onChange={(e) => setSlotDate(e.target.value)}
                        className="w-full glass-input py-2 text-sm"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">Start Time</label>
                        <input
                          type="time"
                          value={slotStartTime}
                          onChange={(e) => setSlotStartTime(e.target.value)}
                          className="w-full glass-input py-2 text-sm font-semibold"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">End Time</label>
                        <input
                          type="time"
                          value={slotEndTime}
                          onChange={(e) => setSlotEndTime(e.target.value)}
                          className="w-full glass-input py-2 text-sm font-semibold"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">Slot Seat Capacity</label>
                      <input
                        type="number"
                        min="1"
                        value={slotCapacity}
                        onChange={(e) => setSlotCapacity(e.target.value)}
                        className="w-full glass-input py-2 text-sm"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={slotsLoading}
                      className="premium-btn-primary w-full py-2.5 text-sm gap-1.5"
                    >
                      {slotsLoading ? (
                        <Loader2 className="animate-spin" size={16} />
                      ) : (
                        <Plus size={16} />
                      )}
                      Generate Booking Slot
                    </button>
                  </form>
                ) : (
                  <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-900 text-center text-slate-500 text-xs py-8">
                    Save the offer details first to enable booking slot generation!
                  </div>
                )}
              </div>

              {/* Slots List */}
              {isEdit && (
                <div className="glass-card rounded-2xl p-6">
                  <h4 className="font-bold text-slate-200 text-sm mb-4">Active Booking Slots ({slots.length})</h4>
                  
                  {slots.length > 0 ? (
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                      {slots.map((s) => (
                        <div 
                          key={s.id}
                          className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="space-y-1">
                            <div className="font-bold text-slate-200">{formatDate(s.slotDate)}</div>
                            <div className="text-[10px] text-slate-500 font-semibold flex items-center gap-1">
                              <Clock size={11} />
                              {formatTime(s.startTime)} – {formatTime(s.endTime)}
                            </div>
                            <div className="text-[10px] text-slate-400 font-semibold">
                              Capacity: <span className="font-extrabold text-slate-200">{s.bookedCount}/{s.capacity}</span> reserved
                            </div>
                          </div>
                          
                          <button
                            onClick={() => handleDeleteSlot(s.id)}
                            className="p-1.5 rounded-lg border border-slate-800 text-slate-500 hover:text-rose-400 hover:border-rose-950/30 hover:bg-rose-950/10 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-slate-600 text-xs py-8 bg-slate-950/20 rounded-xl border border-slate-900">
                      No slots generated for this campaign yet.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
