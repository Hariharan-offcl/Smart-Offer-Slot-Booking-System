import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { api } from '../services/api';
import type { DashboardSummary, Business } from '../services/types';
import { 
  Tag, 
  Calendar, 
  Users, 
  Percent, 
  Loader2, 
  MapPin, 
  Phone, 
  Clock,
  ArrowRight,
  Edit2,
  X,
  Plus,
  AlertTriangle
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminDashboard: React.FC = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Business profile form state
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileType, setProfileType] = useState('Gym');
  const [profileOwner, setProfileOwner] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [profileCity, setProfileCity] = useState('');
  const [profileLogo, setProfileLogo] = useState('');
  const [profileOpenTime, setProfileOpenTime] = useState('09:00');
  const [profileCloseTime, setProfileCloseTime] = useState('21:00');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [summaryData, businessData] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/business').catch(() => null) // Ignore failure if not initialized
      ]);
      setSummary(summaryData);
      
      if (businessData) {
        setBusiness(businessData);
        setProfileName(businessData.name);
        setProfileType(businessData.businessType);
        setProfileOwner(businessData.ownerName);
        setProfilePhone(businessData.phone);
        setProfileEmail(businessData.email);
        setProfileAddress(businessData.address);
        setProfileCity(businessData.city);
        setProfileLogo(businessData.logoUrl || '');
        setProfileOpenTime(businessData.openingTime.substring(0, 5));
        setProfileCloseTime(businessData.closingTime.substring(0, 5));
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileError(null);
    try {
      const payload = {
        name: profileName,
        businessType: profileType,
        ownerName: profileOwner,
        phone: profilePhone,
        email: profileEmail,
        address: profileAddress,
        city: profileCity,
        logoUrl: profileLogo || null,
        openingTime: profileOpenTime.length === 5 ? `${profileOpenTime}:00` : profileOpenTime,
        closingTime: profileCloseTime.length === 5 ? `${profileCloseTime}:00` : profileCloseTime,
      };

      const updatedBusiness = await api.post('/business', payload);
      setBusiness(updatedBusiness);
      setShowProfileModal(false);
    } catch (err: any) {
      setProfileError(err.message || 'Failed to save business profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'pending': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'cancelled': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'completed': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'noshow': return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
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

  if (loading) {
    return (
      <AdminLayout>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="animate-spin text-teal-400" size={36} />
        </div>
      </AdminLayout>
    );
  }

  if (error || !summary) {
    return (
      <AdminLayout>
        <div className="glass-card rounded-2xl p-8 max-w-xl mx-auto text-center mt-12 border-rose-500/20">
          <h3 className="text-xl font-bold text-rose-400 mb-2">Error Loading Dashboard</h3>
          <p className="text-slate-400 mb-6">{error || 'An unexpected error occurred.'}</p>
          <button 
            onClick={() => window.location.reload()}
            className="premium-btn-primary mx-auto"
          >
            Retry Loading
          </button>
        </div>
      </AdminLayout>
    );
  }

  const kpis = [
    { name: 'Total Offers', value: summary.totalOffers, subText: `${summary.activeOffers} active now`, icon: Tag, color: 'from-blue-500/15 to-indigo-500/5 text-blue-400 border-blue-500/10' },
    { name: 'Total Bookings', value: summary.totalBookings, subText: `${summary.todaysBookings} bookings today`, icon: Calendar, color: 'from-teal-500/15 to-emerald-500/5 text-teal-400 border-teal-500/10' },
    { name: 'Booked Seats', value: summary.bookedSeats, subText: `Out of ${summary.totalCapacity} capacity`, icon: Users, color: 'from-violet-500/15 to-purple-500/5 text-violet-400 border-violet-500/10' },
    { name: 'Conversion Rate', value: `${summary.conversionRate}%`, subText: `${summary.availableSeats} seats remaining`, icon: Percent, color: 'from-amber-500/15 to-orange-500/5 text-amber-400 border-amber-500/10' },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Business Hero Banner */}
        {business ? (
          <div className="glass-card rounded-3xl p-6 lg:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-teal-500/5 to-indigo-500/5 pointer-events-none" />
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 z-10">
              {business.logoUrl ? (
                <img 
                  src={business.logoUrl} 
                  alt={business.name} 
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-slate-800 shadow-md shadow-slate-950/20"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-750 flex items-center justify-center font-bold text-teal-400 text-3xl shadow-md">
                  {business.name[0]}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-2xl font-bold tracking-tight text-slate-100">{business.name}</h2>
                  <span className="premium-badge bg-teal-500/10 text-teal-400 border border-teal-500/20 text-xs">
                    {business.businessType}
                  </span>
                </div>
                <div className="flex flex-wrap gap-y-1.5 gap-x-4 text-xs font-medium text-slate-400 mt-2">
                  <div className="flex items-center gap-1"><MapPin size={13} className="text-slate-500" /> {business.address}, {business.city}</div>
                  <div className="flex items-center gap-1"><Phone size={13} className="text-slate-500" /> {business.phone}</div>
                  <div className="flex items-center gap-1"><Clock size={13} className="text-slate-500" /> {formatTime(business.openingTime)} - {formatTime(business.closingTime)}</div>
                </div>
              </div>
            </div>
            
            <div className="z-10 flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <button 
                onClick={() => setShowProfileModal(true)}
                className="premium-btn-secondary w-full sm:w-auto h-12"
              >
                <Edit2 size={15} />
                Edit Profile
              </button>

              <Link 
                to="/admin/offers"
                className="premium-btn-primary w-full sm:w-auto h-12"
              >
                Manage Offers
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="glass-card rounded-3xl p-6 lg:p-8 border-dashed border-slate-700/80 text-center flex flex-col items-center justify-center py-12 bg-slate-900/20">
            <Plus size={32} className="text-teal-400 mb-3 animate-pulse" />
            <h3 className="text-lg font-bold text-slate-200">No Business Profile Found</h3>
            <p className="text-slate-400 text-sm max-w-sm mt-1.5 mb-6">Initialize your brand profile to populate business details, category, logo, and operational hours.</p>
            <button 
              onClick={() => setShowProfileModal(true)} 
              className="premium-btn-primary"
            >
              Initialize Business Profile
            </button>
          </div>
        )}

        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div 
                key={kpi.name}
                className={`glass-card glass-card-hover rounded-2xl p-6 border bg-gradient-to-br ${kpi.color} flex flex-col justify-between`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{kpi.name}</span>
                  <div className="p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/80">
                    <Icon size={20} />
                  </div>
                </div>
                <div>
                  <h3 className="text-3xl font-extrabold text-slate-100 tracking-tight leading-none mb-1">{kpi.value}</h3>
                  <span className="text-xs text-slate-500 font-medium">{kpi.subText}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Bookings Table */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-850 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg text-slate-200">Recent Booking Submissions</h3>
              <p className="text-xs text-slate-500 mt-0.5">Summary of latest reservations submitted through the booking page</p>
            </div>
            <Link 
              to="/admin/bookings"
              className="text-xs font-semibold text-teal-400 hover:text-teal-300 flex items-center gap-1 group"
            >
              View All Bookings
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          
          <div className="overflow-x-auto">
            {summary.recentBookings.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950/50 border-b border-slate-850 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-4 px-6">Reference</th>
                    <th className="py-4 px-6">Customer</th>
                    <th className="py-4 px-6">Offer</th>
                    <th className="py-4 px-6">Slot details</th>
                    <th className="py-4 px-6 text-center">Seats</th>
                    <th className="py-4 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/60 text-sm">
                  {summary.recentBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-900/20 transition-colors">
                      <td className="py-4 px-6 font-mono font-semibold text-slate-300">{b.bookingReference}</td>
                      <td className="py-4 px-6 font-medium text-slate-200">{b.customerName}</td>
                      <td className="py-4 px-6 text-slate-300">{b.offerName}</td>
                      <td className="py-4 px-6 text-xs text-slate-400">
                        <div className="font-semibold">{formatDate(b.slotDate)}</div>
                        <div className="text-slate-500 mt-0.5">{formatTime(b.startTime)} - {formatTime(b.endTime)}</div>
                      </td>
                      <td className="py-4 px-6 text-center font-bold text-slate-300">{b.peopleCount}</td>
                      <td className="py-4 px-6">
                        <span className={`premium-badge border ${getStatusColor(b.status)}`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-12 text-center text-slate-500">
                No recent bookings recorded. Create an offer and book a slot to view stats!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Business Profile Modal Overlay */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md px-4 py-6 overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 animate-slide-up max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-5 border-b border-slate-800 mb-6">
              <div>
                <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                  <Edit2 size={20} className="text-teal-400" />
                  {business ? 'Edit Business Profile' : 'Create Business Profile'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Define category and operational metadata for your enterprise</p>
              </div>
              <button 
                onClick={() => setShowProfileModal(false)}
                className="p-1 rounded-xl hover:bg-slate-800 text-slate-500 hover:text-slate-300 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {profileError && (
              <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-3">
                <AlertTriangle className="text-rose-400 flex-shrink-0" size={16} />
                <span>{profileError}</span>
              </div>
            )}

            {/* Profile Form */}
            <form onSubmit={handleProfileSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Business Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Business Name</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Absolute Fitness"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full glass-input text-xs h-10"
                  />
                </div>

                {/* Business Type */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Business Type</label>
                  <select
                    value={profileType}
                    onChange={(e) => setProfileType(e.target.value)}
                    className="w-full glass-input text-xs h-10 bg-slate-950/60"
                  >
                    {['Restaurant', 'Gym', 'Salon', 'Clinic', 'Coaching', 'Turf', 'Other'].map(type => (
                      <option key={type} value={type} className="bg-slate-900 text-slate-200">{type}</option>
                    ))}
                  </select>
                </div>

                {/* Owner Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Owner Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter owner name"
                    value={profileOwner}
                    onChange={(e) => setProfileOwner(e.target.value)}
                    className="w-full glass-input text-xs h-10"
                  />
                </div>

                {/* Phone Number */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="Contact number"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full glass-input text-xs h-10"
                  />
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="Contact email"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full glass-input text-xs h-10"
                  />
                </div>

                {/* Logo URL */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Logo URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="Http logo link"
                    value={profileLogo}
                    onChange={(e) => setProfileLogo(e.target.value)}
                    className="w-full glass-input text-xs h-10"
                  />
                </div>

                {/* Opening Hours */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Opening Time</label>
                  <input
                    type="time"
                    required
                    value={profileOpenTime}
                    onChange={(e) => setProfileOpenTime(e.target.value)}
                    className="w-full glass-input text-xs h-10"
                  />
                </div>

                {/* Closing Hours */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Closing Time</label>
                  <input
                    type="time"
                    required
                    value={profileCloseTime}
                    onChange={(e) => setProfileCloseTime(e.target.value)}
                    className="w-full glass-input text-xs h-10"
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Street Address</label>
                <input
                  type="text"
                  required
                  placeholder="E.g. 1st block, Koramangala"
                  value={profileAddress}
                  onChange={(e) => setProfileAddress(e.target.value)}
                  className="w-full glass-input text-xs h-10"
                />
              </div>

              {/* City */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">City</label>
                <input
                  type="text"
                  required
                  placeholder="E.g. Bengaluru"
                  value={profileCity}
                  onChange={(e) => setProfileCity(e.target.value)}
                  className="w-full glass-input text-xs h-10"
                />
              </div>

              {/* Action buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="premium-btn-secondary h-11 text-xs px-5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="premium-btn-primary h-11 text-xs px-5"
                >
                  {savingProfile ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Saving Profile...</span>
                    </div>
                  ) : (
                    'Save Profile'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
