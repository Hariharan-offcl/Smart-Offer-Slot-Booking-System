import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { api } from '../services/api';
import type { Booking, BookingStatus } from '../services/types';
import { 
  Search, 
  Calendar, 
  User, 
  Phone, 
  Mail, 
  Clock, 
  UserCheck, 
  CheckCircle,
  XCircle,
  HelpCircle,
  Users,
  Loader2,
  FileSpreadsheet
} from 'lucide-react';

export const AdminBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await api.get('/bookings');
      setBookings(data || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleStatusUpdate = async (id: string, newStatus: BookingStatus) => {
    try {
      await api.put(`/bookings/${id}/status`, { status: newStatus });
      setBookings(bookings.map(b => b.id === id ? { ...b, status: newStatus } : b));
    } catch (err: any) {
      alert(err.message || 'Failed to update booking status.');
    }
  };

  const getStatusColor = (status: BookingStatus) => {
    switch (status) {
      case 'Confirmed': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Pending': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Cancelled': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'Completed': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'NoShow': return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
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

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = 
      b.bookingReference.toLowerCase().includes(search.toLowerCase()) ||
      b.customerName.toLowerCase().includes(search.toLowerCase()) ||
      b.customerPhone.includes(search) ||
      b.offerTitle.toLowerCase().includes(search.toLowerCase());
      
    const matchesStatus = statusFilter === 'ALL' || b.status.toLowerCase() === statusFilter.toLowerCase();
    
    return matchesSearch && matchesStatus;
  });

  const exportToCSV = () => {
    if (filteredBookings.length === 0) return;
    
    const headers = ['Reference', 'Customer Name', 'Phone', 'Email', 'Offer Name', 'Slot Date', 'Slot Time', 'People Count', 'Status', 'Booked At'];
    const rows = filteredBookings.map(b => [
      b.bookingReference,
      b.customerName,
      b.customerPhone,
      b.customerEmail || '',
      b.offerTitle,
      formatDate(b.slotDate),
      `${formatTime(b.startTime)} - ${formatTime(b.endTime)}`,
      b.peopleCount,
      b.status,
      new Date(b.createdAt).toLocaleString('en-IN')
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `bookings_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

  return (
    <AdminLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Controls and Stats Header */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
              <Search size={18} />
            </div>
            <input
              type="text"
              placeholder="Search by reference, customer name, phone, offer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full glass-input pl-11 h-12"
            />
          </div>

          {/* Filters & Export */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex bg-slate-900 border border-slate-800 p-1.5 rounded-xl">
              {['ALL', 'Pending', 'Confirmed', 'Cancelled', 'Completed', 'NoShow'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`
                    px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200
                    ${statusFilter === st 
                      ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 shadow-md shadow-teal-500/10' 
                      : 'text-slate-400 hover:text-slate-200'
                    }
                  `}
                >
                  {st === 'NoShow' ? 'No Show' : st}
                </button>
              ))}
            </div>

            <button
              onClick={exportToCSV}
              disabled={filteredBookings.length === 0}
              className="premium-btn-secondary h-12 shrink-0 px-4 flex items-center gap-2 hover:border-teal-900/50 hover:bg-teal-950/10 hover:text-teal-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileSpreadsheet size={16} />
              Export CSV
            </button>
          </div>
        </div>

        {/* Bookings View */}
        {filteredBookings.length > 0 ? (
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950/50 border-b border-slate-850 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-4 px-6">Reference</th>
                    <th className="py-4 px-6">Customer details</th>
                    <th className="py-4 px-6">Offer Campaign</th>
                    <th className="py-4 px-6">Slot Date & Time</th>
                    <th className="py-4 px-6 text-center">Seats</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-right">Quick actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/60 text-sm">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-900/10 transition-colors group">
                      {/* Reference Code */}
                      <td className="py-4 px-6">
                        <div className="font-mono font-bold text-slate-200 text-base">{b.bookingReference}</div>
                        <div className="text-[10px] text-slate-500 font-semibold mt-1">
                          Booked: {new Date(b.createdAt).toLocaleDateString('en-IN')} {new Date(b.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      {/* Customer Info */}
                      <td className="py-4 px-6">
                        <div className="font-bold text-slate-200 flex items-center gap-1.5">
                          <User size={14} className="text-teal-400" />
                          {b.customerName}
                        </div>
                        <div className="flex flex-col gap-0.5 mt-1.5 text-xs text-slate-400">
                          <div className="flex items-center gap-1"><Phone size={12} className="text-slate-500" /> {b.customerPhone}</div>
                          {b.customerEmail && (
                            <div className="flex items-center gap-1"><Mail size={12} className="text-slate-500" /> {b.customerEmail}</div>
                          )}
                        </div>
                        {b.specialNote && (
                          <div className="mt-2 text-xs bg-slate-950/40 p-2 rounded-lg border border-slate-850/60 max-w-xs text-slate-400 italic">
                            Note: "{b.specialNote}"
                          </div>
                        )}
                      </td>

                      {/* Offer Details */}
                      <td className="py-4 px-6">
                        <div className="font-semibold text-slate-200">{b.offerTitle}</div>
                        <div className="text-xs text-slate-500 font-medium mt-1">Business: {b.businessName}</div>
                      </td>

                      {/* Slot Details */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-300">
                          <Calendar size={13} className="text-slate-500" />
                          {formatDate(b.slotDate)}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1 font-semibold">
                          <Clock size={13} className="text-slate-500" />
                          {formatTime(b.startTime)} - {formatTime(b.endTime)}
                        </div>
                      </td>

                      {/* Seats Count */}
                      <td className="py-4 px-6 text-center">
                        <span className="font-extrabold text-slate-200 bg-slate-950/60 border border-slate-850 py-1.5 px-3 rounded-xl inline-flex items-center gap-1">
                          <Users size={12} className="text-slate-500" />
                          {b.peopleCount}
                        </span>
                      </td>

                      {/* Current Status Badge */}
                      <td className="py-4 px-6">
                        <span className={`premium-badge border ${getStatusColor(b.status)}`}>
                          {b.status === 'NoShow' ? 'No Show' : b.status}
                        </span>
                      </td>

                      {/* Quick Actions Buttons */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                          {b.status === 'Pending' && (
                            <button
                              onClick={() => handleStatusUpdate(b.id, 'Confirmed')}
                              title="Confirm Booking"
                              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-emerald-400 hover:border-emerald-950/40 hover:bg-emerald-950/10 transition-all"
                            >
                              <CheckCircle size={16} />
                            </button>
                          )}
                          
                          {b.status !== 'Completed' && b.status !== 'Cancelled' && (
                            <>
                              <button
                                onClick={() => handleStatusUpdate(b.id, 'Completed')}
                                title="Complete Booking"
                                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-indigo-400 hover:border-indigo-950/40 hover:bg-indigo-950/10 transition-all"
                              >
                                <UserCheck size={16} />
                              </button>

                              <button
                                onClick={() => handleStatusUpdate(b.id, 'NoShow')}
                                title="Mark as No Show"
                                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-amber-400 hover:border-amber-950/40 hover:bg-amber-950/10 transition-all"
                              >
                                <HelpCircle size={16} />
                              </button>
                            </>
                          )}

                          {b.status !== 'Cancelled' && (
                            <button
                              onClick={() => handleStatusUpdate(b.id, 'Cancelled')}
                              title="Cancel Booking"
                              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-950/40 hover:bg-rose-950/10 transition-all"
                            >
                              <XCircle size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="glass-card rounded-2xl border-dashed border-slate-700/80 p-12 text-center py-20 bg-slate-900/10 animate-fade-in">
            <Calendar size={36} className="text-slate-600 mx-auto mb-3 animate-pulse" />
            <h3 className="font-bold text-lg text-slate-200">No Bookings Found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">No bookings match the search criteria. Shared your public listing page to acquire slot bookings!</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
