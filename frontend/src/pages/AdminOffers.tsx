import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { api } from '../services/api';
import type { Offer } from '../services/types';
import { 
  Plus, 
  Search, 
  Tag, 
  Calendar, 
  Trash2, 
  Edit3, 
  Loader2,
  ListTodo
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminOffers: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchOffers = async () => {
    try {
      setLoading(true);
      const data = await api.get('/offers');
      setOffers(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this offer and all associated slots? This action is irreversible.')) {
      return;
    }

    try {
      await api.delete(`/offers/${id}`);
      setOffers(offers.filter(o => o.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete offer.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'draft': return 'bg-slate-500/15 text-slate-400 border-slate-700/50';
      case 'paused': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'expired': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'cancelled': return 'bg-rose-950/20 text-rose-500 border-rose-950/40';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const filteredOffers = offers.filter(o => 
    o.title.toLowerCase().includes(search.toLowerCase()) ||
    o.category.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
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
        {/* Controls Header */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
              <Search size={18} />
            </div>
            <input
              type="text"
              placeholder="Search by title or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full glass-input pl-11"
            />
          </div>

          <Link 
            to="/admin/offers/new"
            className="premium-btn-primary h-12 shrink-0"
          >
            <Plus size={18} />
            Create New Offer
          </Link>
        </div>

        {/* Offers Grid */}
        {filteredOffers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOffers.map((offer) => (
              <div 
                key={offer.id}
                className="glass-card glass-card-hover rounded-2xl border border-slate-800/80 overflow-hidden flex flex-col justify-between"
              >
                {/* Offer Header Detail */}
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-950/60 border border-slate-850 px-2 py-0.5 rounded-md">
                        {offer.category}
                      </span>
                      <h3 className="font-bold text-lg text-slate-100 mt-2 line-clamp-1">{offer.title}</h3>
                    </div>
                    <span className={`premium-badge border ${getStatusColor(offer.status)}`}>
                      {offer.status}
                    </span>
                  </div>

                  <p className="text-slate-400 text-sm line-clamp-2 min-h-[40px] leading-relaxed">
                    {offer.description}
                  </p>

                  {/* Pricing Box */}
                  <div className="flex items-center gap-3 bg-slate-950/40 p-3 rounded-xl border border-slate-900">
                    <div>
                      <div className="text-[10px] font-semibold text-slate-500 uppercase">Offer Price</div>
                      <div className="text-xl font-extrabold text-teal-400">₹{offer.offerPrice}</div>
                    </div>
                    <div className="border-l border-slate-850 h-8 self-center" />
                    <div>
                      <div className="text-[10px] font-semibold text-slate-500 uppercase">Original</div>
                      <div className="text-sm font-semibold text-slate-400 line-through">₹{offer.originalPrice}</div>
                    </div>
                    <div className="ml-auto bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-lg px-2 py-1 text-xs font-bold">
                      {offer.discountPercentage}% OFF
                    </div>
                  </div>

                  {/* Date details */}
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Calendar size={14} className="text-slate-600" />
                    <span>Validity: {formatDate(offer.startDate)} – {formatDate(offer.endDate)}</span>
                  </div>

                  {/* Slots Info */}
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <ListTodo size={14} className="text-slate-600" />
                    <span>Slots created: <strong className="text-slate-300 font-bold">{offer.slots?.length || 0}</strong></span>
                  </div>
                </div>

                {/* Operations Footer */}
                <div className="px-6 py-4 bg-slate-950/30 border-t border-slate-850/50 flex items-center justify-between gap-3">
                  <Link 
                    to={`/admin/offers/${offer.id}`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition-all"
                  >
                    <Edit3 size={14} />
                    Edit & Slots
                  </Link>

                  <button
                    onClick={() => handleDelete(offer.id)}
                    className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-500 hover:text-rose-400 hover:border-rose-950/40 hover:bg-rose-950/15 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card rounded-2xl border-dashed border-slate-700/80 p-12 text-center py-20 bg-slate-900/10">
            <Tag size={36} className="text-slate-600 mx-auto mb-3 animate-pulse" />
            <h3 className="font-bold text-lg text-slate-200">No Offers Found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">Click "Create New Offer" to design a promotional campaign, set slot limits, and generate bookings!</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
