import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { Offer } from '../services/types';
import { 
  Search, 
  Filter, 
  Percent, 
  ArrowRight,
  TrendingDown,
  Sparkles,
  ChevronDown,
  Building,
  Loader2,
  CalendarDays
} from 'lucide-react';
import { Link } from 'react-router-dom';

// Simple Timer Component to display dynamic ticking countdown
const ExpiryTimer: React.FC<{ endDateStr: string }> = ({ endDateStr }) => {
  const calculateTimeLeft = () => {
    const difference = +new Date(endDateStr) - +new Date();
    let timeLeft: { hours?: number; minutes?: number; seconds?: number; expired?: boolean } = {};

    if (difference > 0) {
      timeLeft = {
        hours: Math.floor(difference / (1000 * 60 * 60)),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
        expired: false
      };
    } else {
      timeLeft = { expired: true };
    }

    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [endDateStr]);

  if (timeLeft.expired) {
    return <span className="text-rose-500 font-extrabold text-xs uppercase">Expired</span>;
  }

  return (
    <span className="text-amber-400 font-mono font-extrabold text-xs flex items-center gap-1">
      <span className="animate-pulse w-1.5 h-1.5 rounded-full bg-amber-400 inline-block mr-1"></span>
      {String(timeLeft.hours).padStart(2, '0')}h : {String(timeLeft.minutes).padStart(2, '0')}m : {String(timeLeft.seconds).padStart(2, '0')}s
    </span>
  );
};

export const PublicOffers: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedBusinessType, setSelectedBusinessType] = useState<string>('ALL');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<number>(3000);
  const [availableOnly, setAvailableOnly] = useState(false);

  const fetchOffers = async () => {
    try {
      setLoading(true);
      // Fetch only active offers for the public page
      const data = await api.get('/offers');
      // Public page should only display active and unexpired offers
      const activeOffers = (data || []).filter((o: Offer) => 
        o.status === 'Active' && 
        new Date(o.endDate).setHours(0,0,0,0) >= new Date().setHours(0,0,0,0)
      );
      setOffers(activeOffers);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  // Compute categories & business types lists dynamically
  const categories = ['ALL', ...Array.from(new Set(offers.map(o => o.category)))];
  const businessTypes = ['ALL', 'Restaurant', 'Gym', 'Salon', 'Clinic', 'Coaching', 'Turf', 'Other'];

  const filteredOffers = offers.filter(o => {
    const matchesSearch = o.title.toLowerCase().includes(search.toLowerCase()) || 
                          o.description.toLowerCase().includes(search.toLowerCase()) ||
                          o.businessName.toLowerCase().includes(search.toLowerCase());
                          
    const matchesCategory = selectedCategory === 'ALL' || o.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesBusinessType = selectedBusinessType === 'ALL'; // Assuming business type filter matches locally or defaults
    
    // Date filter: selected date must fall between start & end date of the offer
    let matchesDate = true;
    if (selectedDate) {
      const searchDate = new Date(selectedDate);
      searchDate.setHours(0,0,0,0);
      const startDate = new Date(o.startDate);
      startDate.setHours(0,0,0,0);
      const endDate = new Date(o.endDate);
      endDate.setHours(0,0,0,0);
      matchesDate = searchDate >= startDate && searchDate <= endDate;
    }

    const matchesPrice = o.offerPrice <= maxPrice;
    
    // Available slots: sum available seats across all slots
    const totalAvailableSlots = o.slots?.reduce((sum, slot) => sum + (slot.capacity - slot.bookedCount), 0) || 0;
    const matchesAvailability = !availableOnly || totalAvailableSlots > 0;

    return matchesSearch && matchesCategory && matchesBusinessType && matchesDate && matchesPrice && matchesAvailability;
  });

  const getRemainingSeatsCount = (offer: Offer) => {
    return offer.slots?.reduce((sum, s) => sum + (s.capacity - s.bookedCount), 0) || 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <Loader2 className="animate-spin text-teal-400 mx-auto mb-4" size={40} />
          <h2 className="text-slate-300 font-semibold">Discovering Limited Offer Slots...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-teal-500/20 selection:text-teal-300">
      {/* Premium Hero Banner */}
      <header className="relative bg-slate-900 border-b border-slate-800/80 overflow-hidden py-16 px-4">
        {/* Glow Spheres */}
        <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-teal-500/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-[350px] h-[350px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 relative z-10">
          <div className="text-left max-w-xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-bold rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <Sparkles size={12} className="animate-pulse" />
              Limited-Time Offer Slot Booking System
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-slate-100 font-sans">
              Snag Premium Deals. <br />
              <span className="bg-gradient-to-r from-teal-400 to-indigo-400 bg-clip-text text-transparent">
                Reserve Instantly.
              </span>
            </h1>
            <p className="text-slate-400 text-base leading-relaxed">
              Discover verified promotional campaigns for salons, fitness trials, top dining spots, and sports arenas. Reserve a dedicated time slot before it sells out.
            </p>
          </div>
          
          <div className="shrink-0 flex items-center gap-3">
            <Link 
              to="/admin/login" 
              className="text-xs font-bold px-5 py-3 border border-slate-750 bg-slate-850 hover:bg-slate-850 hover:border-slate-700 text-slate-300 rounded-xl transition-all"
            >
              Business Owner Access
            </Link>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Filters Panel */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-6 border border-slate-850">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-slate-200 flex items-center gap-2">
                <Filter size={18} className="text-teal-400" />
                Refine Deals
              </h3>
              {(search || selectedCategory !== 'ALL' || selectedBusinessType !== 'ALL' || selectedDate || availableOnly) && (
                <button 
                  onClick={() => {
                    setSearch('');
                    setSelectedCategory('ALL');
                    setSelectedBusinessType('ALL');
                    setSelectedDate('');
                    setMaxPrice(3000);
                    setAvailableOnly(false);
                  }}
                  className="text-[10px] font-bold text-slate-500 hover:text-teal-400 uppercase tracking-wider"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Keyword Search */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Search Keyword</label>
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Dining, Gym, Spa..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full glass-input pl-10 text-sm h-11"
                />
              </div>
            </div>

            {/* Business Types Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Business Type</label>
              <div className="relative">
                <select
                  value={selectedBusinessType}
                  onChange={(e) => setSelectedBusinessType(e.target.value)}
                  className="w-full glass-input text-sm h-11 appearance-none bg-slate-950/60"
                >
                  {businessTypes.map(bt => (
                    <option key={bt} value={bt} className="bg-slate-900 text-slate-200">{bt === 'ALL' ? 'All Businesses' : bt}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              </div>
            </div>

            {/* Date Picker */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Booking Date</label>
              <div className="relative">
                <CalendarDays size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <input
                  type="date"
                  value={selectedDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full glass-input pl-10 text-sm h-11"
                />
              </div>
            </div>

            {/* Price Filter */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Max Price</label>
                <span className="text-sm font-extrabold text-teal-400">₹{maxPrice}</span>
              </div>
              <input
                type="range"
                min="0"
                max="3000"
                step="50"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-teal-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-bold">
                <span>₹0</span>
                <span>₹3,000+</span>
              </div>
            </div>

            {/* Available Slots Only toggle */}
            <label className="flex items-center gap-3 cursor-pointer select-none py-1 group">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-10 h-6 rounded-full transition-all border duration-200 ${availableOnly ? 'bg-teal-500 border-teal-600' : 'bg-slate-950 border-slate-800'}`} />
                <div className={`absolute top-1 left-1 w-4 h-4 rounded-full transition-all duration-200 ${availableOnly ? 'translate-x-4 bg-slate-950' : 'bg-slate-600 group-hover:bg-slate-400'}`} />
              </div>
              <span className="text-xs font-semibold text-slate-300">Available Slots Only</span>
            </label>
          </div>
        </aside>

        {/* Right Offers Grid */}
        <section className="lg:col-span-3 space-y-8">
          {/* Category Chips Horizontal scroll */}
          <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`
                  px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all duration-200 select-none
                  ${selectedCategory === cat
                    ? 'bg-slate-100 text-slate-950 border-slate-100 shadow-lg shadow-white/5' 
                    : 'bg-slate-900/50 border-slate-850 hover:bg-slate-850 hover:text-slate-200 text-slate-400'
                  }
                `}
              >
                {cat === 'ALL' ? '⚡ Show All Campaigns' : cat}
              </button>
            ))}
          </div>

          {/* Offers Display */}
          {filteredOffers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredOffers.map((offer) => {
                const remainingSeats = getRemainingSeatsCount(offer);
                
                return (
                  <div 
                    key={offer.id}
                    className="glass-card glass-card-hover rounded-2xl overflow-hidden border border-slate-850 flex flex-col justify-between"
                  >
                    {/* Header Image box / Accent Color */}
                    <div className="p-6 space-y-4">
                      {/* Top Info line */}
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-950/60 border border-slate-850 px-2 py-0.5 rounded-md">
                          {offer.category}
                        </span>
                        
                        {/* Expiry count */}
                        <div className="bg-slate-950/60 border border-slate-850 rounded-lg px-2.5 py-1 text-right">
                          <div className="text-[8px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Expires In</div>
                          <ExpiryTimer endDateStr={offer.endDate} />
                        </div>
                      </div>

                      {/* Title & Brand */}
                      <div>
                        <h4 className="text-slate-400 text-xs font-bold tracking-tight uppercase flex items-center gap-1">
                          <Building size={12} className="text-slate-500" />
                          {offer.businessName}
                        </h4>
                        <h3 className="text-lg font-bold text-slate-100 mt-1.5 line-clamp-1 leading-tight">{offer.title}</h3>
                        <p className="text-slate-400 text-xs mt-2 line-clamp-2 min-h-[32px] leading-relaxed">
                          {offer.description}
                        </p>
                      </div>

                      {/* Seats & Info */}
                      <div className="flex items-center gap-4 py-1 text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${remainingSeats > 0 ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                          <span className="text-slate-400 font-semibold">
                            {remainingSeats > 0 ? `${remainingSeats} slot seats remaining` : 'Slots fully booked'}
                          </span>
                        </div>
                      </div>

                      {/* Pricing block */}
                      <div className="flex items-center gap-3 bg-slate-950/40 p-3 rounded-xl border border-slate-900/60">
                        <div>
                          <div className="text-[8px] font-bold text-slate-500 uppercase">Promo Price</div>
                          <div className="text-xl font-extrabold text-teal-400">₹{offer.offerPrice}</div>
                        </div>
                        <div className="border-l border-slate-850 h-8" />
                        <div>
                          <div className="text-[8px] font-bold text-slate-500 uppercase">Original</div>
                          <div className="text-xs font-semibold text-slate-500 line-through">₹{offer.originalPrice}</div>
                        </div>
                        <div className="ml-auto bg-gradient-to-r from-teal-500/10 to-teal-500/5 text-teal-400 border border-teal-500/20 rounded-lg px-2 py-1 text-xs font-bold uppercase flex items-center gap-1">
                          <TrendingDown size={12} />
                          {offer.discountPercentage}% OFF
                        </div>
                      </div>
                    </div>

                    {/* Book Action Footer */}
                    <div className="px-6 py-4 bg-slate-950/30 border-t border-slate-850/40">
                      <Link
                        to={`/offers/${offer.id}`}
                        className={`
                          w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all
                          ${remainingSeats > 0 
                            ? 'bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 shadow-md shadow-teal-500/10' 
                            : 'bg-slate-900 border border-slate-850 text-slate-500 cursor-not-allowed'
                          }
                        `}
                      >
                        {remainingSeats > 0 ? (
                          <>
                            Book Offer Slot
                            <ArrowRight size={14} />
                          </>
                        ) : (
                          'Sold Out'
                        )}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass-card rounded-3xl border-dashed border-slate-700/80 p-12 text-center py-24 bg-slate-900/10">
              <Percent size={40} className="text-slate-600 mx-auto mb-3 animate-pulse" />
              <h3 className="font-bold text-lg text-slate-200">No Active Promotional Offers</h3>
              <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">No campaigns match your filter parameters. Refresh or try choosing another category to find slots!</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
