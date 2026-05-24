import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Tag, 
  CalendarCheck, 
  LogOut, 
  Menu, 
  X, 
  Building,
  ChevronRight
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const adminEmail = localStorage.getItem('email') || 'admin@smartbooking.com';
  const adminName = localStorage.getItem('name') || 'Admin Owner';

  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Manage Offers', path: '/admin/offers', icon: Tag },
    { name: 'Manage Bookings', path: '/admin/bookings', icon: CalendarCheck },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    localStorage.removeItem('name');
    localStorage.removeItem('role');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100 font-sans">
      {/* Mobile Sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 lg:static
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div>
          {/* Header/Logo */}
          <div className="h-20 flex items-center justify-between px-6 border-b border-slate-850">
            <Link to="/admin/dashboard" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-500 to-indigo-600 flex items-center justify-center font-bold text-slate-950 text-lg shadow-lg shadow-teal-500/20">
                S
              </div>
              <span className="font-semibold text-lg tracking-wide bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">
                SmartBooking
              </span>
            </Link>
            <button 
              className="p-1 lg:hidden text-slate-400 hover:text-slate-200"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={20} />
            </button>
          </div>

          {/* Links */}
          <nav className="p-4 space-y-1.5">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center justify-between px-4 py-3 rounded-xl font-medium transition-all duration-200 group
                    ${isActive 
                      ? 'bg-gradient-to-r from-teal-500/10 to-teal-500/5 text-teal-400 border-l-4 border-teal-500 shadow-md shadow-teal-950/10' 
                      : 'text-slate-400 hover:bg-slate-850/50 hover:text-slate-200'
                    }
                  `}
                >
                  <div className="flex items-center gap-3.5">
                    <Icon size={20} className={isActive ? 'text-teal-400' : 'text-slate-400 group-hover:text-slate-300 transition-colors'} />
                    <span>{item.name}</span>
                  </div>
                  <ChevronRight size={16} className={`opacity-0 group-hover:opacity-100 transition-all ${isActive ? 'text-teal-400 opacity-100' : 'text-slate-500'}`} />
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer/Logout */}
        <div className="p-4 border-t border-slate-850 bg-slate-900/40">
          <div className="flex items-center gap-3 px-2 py-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-750 flex items-center justify-center font-bold text-teal-400">
              {adminName[0].toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <h4 className="font-medium text-sm text-slate-200 truncate">{adminName}</h4>
              <p className="text-xs text-slate-500 truncate">{adminEmail}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-950/50 hover:bg-rose-950/10 transition-all duration-200"
          >
            <LogOut size={18} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="h-20 border-b border-slate-850/50 bg-slate-900/30 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-2 rounded-xl hover:bg-slate-850 lg:hidden text-slate-300"
            >
              <Menu size={22} />
            </button>
            <h1 className="text-xl font-semibold text-slate-100">
              {menuItems.find(item => location.pathname === item.path || location.pathname.startsWith(`${item.path}/`))?.name || 'Workspace'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link 
              to="/" 
              target="_blank" 
              className="text-xs font-semibold px-4 py-2 bg-slate-800 border border-slate-750 hover:bg-slate-750 text-teal-400 rounded-xl transition-all flex items-center gap-1.5"
            >
              <Building size={14} />
              View Public Page
            </Link>
          </div>
        </header>

        {/* Workspace content */}
        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
};
