import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, FileText, ClipboardList, Send, Users, Settings, 
  LogOut, ShieldAlert, Menu, X, ArrowLeft, Home, Bell, Youtube, Shield,
  BarChart3, HardDrive
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { dbService } from '../../services/db';
import { Announcement } from '../../types';

export const AdminLayout: React.FC = () => {
  const { user, logout, hasPermission } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  
  // Notification States
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const loadNotifications = async () => {
    if (!user) return;
    try {
      const logs = await dbService.getNotifications(user.id);
      setNotifications(logs);
    } catch (e) {
      console.warn('Failed loading notifications', e);
    }
  };

  useEffect(() => {
    // If not authenticated, redirect to login
    if (!user) {
      navigate('/login');
      return;
    }

    // Prevent manual URL access based on permissions
    const currentPath = location.pathname;
    let tokenRequired = '';
    if (currentPath.includes('/admin/plans')) tokenRequired = 'plans';
    else if (currentPath.includes('/admin/products')) tokenRequired = 'products';
    else if (currentPath.includes('/admin/bookings')) tokenRequired = 'bookings';
    else if (currentPath.includes('/admin/contacts')) tokenRequired = 'contacts';
    else if (currentPath.includes('/admin/users')) tokenRequired = 'users';
    else if (currentPath.includes('/admin/settings')) tokenRequired = 'settings';
    else if (currentPath.includes('/admin/footer')) tokenRequired = 'settings';
    else if (currentPath.includes('/admin/youtube')) tokenRequired = 'youtube';
    else if (currentPath.includes('/admin/role-access')) tokenRequired = 'role_access';
    else if (currentPath.includes('/admin/analytics')) tokenRequired = 'analytics';
    else if (currentPath.includes('/admin/storage')) tokenRequired = 'storage';

    if (tokenRequired && !hasPermission(tokenRequired)) {
      navigate('/admin/dashboard'); // Redirect to safety
    }

    dbService.getAnnouncement().then(setAnnouncement);
  }, [user, navigate, location.pathname, hasPermission]);

  useEffect(() => {
    loadNotifications();
    // Poll notifications every 30 seconds for simulated real-time updates
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const handleMarkAsRead = async (notifId: string) => {
    try {
      await dbService.markNotificationRead(notifId);
      loadNotifications();
    } catch (e) {
      console.warn('Failed marking notification as read', e);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!user) return;
    try {
      await Promise.all(notifications.filter(n => !n.read).map(n => dbService.markNotificationRead(n.id)));
      loadNotifications();
    } catch (e) {
      console.warn('Failed marking all notifications as read', e);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) return null;

  // Complete list of sidebar modules with permission check tokens
  const sidebarItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard, token: 'dashboard' },
    { name: 'Approvals & Drafts', path: '/admin/approvals', icon: ShieldAlert, token: 'dashboard' },
    { name: 'Counselling Plans', path: '/admin/plans', icon: ClipboardList, token: 'plans' },
    { name: 'PDF Products', path: '/admin/products', icon: FileText, token: 'products' },
    { name: 'YouTube Content', path: '/admin/youtube', icon: Youtube, token: 'youtube' },
    { name: 'Booking Requests', path: '/admin/bookings', icon: Send, token: 'bookings' },
    { name: 'Message Enquiries', path: '/admin/contacts', icon: Users, token: 'contacts' },
    { name: 'Reports & Analytics', path: '/admin/analytics', icon: BarChart3, token: 'analytics' },
    { name: 'Storage Files', path: '/admin/storage', icon: HardDrive, token: 'storage' },
    { name: 'Manage Admins', path: '/admin/users', icon: Users, token: 'users' }, // Super Admin Only
    { name: 'Role & Access', path: '/admin/role-access', icon: Shield, token: 'role_access' }, // Super Admin Only
    { name: 'Website Settings', path: '/admin/settings', icon: Settings, token: 'settings' }, // Super Admin Only
    { name: 'Footer Management', path: '/admin/footer', icon: Menu, token: 'settings' }, // Super Admin Only
  ];

  const allowedItems = sidebarItems.filter(item => hasPermission(item.token));

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Admin Navigation bar */}
      <header className="bg-slate-900 text-white h-16 shrink-0 flex items-center justify-between px-4 sm:px-6 z-50 sticky top-0 shadow">
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 text-slate-400 hover:text-white rounded-lg lg:hidden transition"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          
          <Link to="/" className="flex items-center space-x-2 text-sm sm:text-base font-bold font-display text-white tracking-tight">
            <span>🩺</span>
            <span>RX MED VISION</span>
            <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded font-mono font-bold tracking-normal">CONSOLE</span>
          </Link>
        </div>

        {/* Admin profile / controls */}
        <div className="flex items-center space-x-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-100">{user.name}</p>
            <span className="text-[9px] font-black uppercase tracking-wider text-teal-400 bg-teal-950 px-2 py-0.5 rounded border border-teal-800">
              {user.role.replace('_', ' ')}
            </span>
          </div>

          <Link
            to="/"
            className="p-2 hover:bg-slate-800 text-slate-300 hover:text-white rounded-full transition"
            title="View Public Site"
          >
            <Home className="h-4.5 w-4.5" />
          </Link>

          {/* Notifications Bell Dropdown */}
          <div className="relative">
            <button
              onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
              className="p-2 hover:bg-slate-800 text-slate-300 hover:text-white rounded-full transition relative cursor-pointer"
              title="Notifications"
            >
              <Bell className="h-4.5 w-4.5" />
              {notifications.some(n => !n.read) && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-rose-500 rounded-full animate-pulse" />
              )}
            </button>

            {notifDropdownOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 text-slate-800 text-left p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                  <span className="text-xs font-black text-gray-900">Inbox Alerts</span>
                  {notifications.some(n => !n.read) && (
                    <button
                      onClick={handleMarkAllAsRead}
                      className="text-[10px] text-blue-700 hover:underline font-bold cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {notifications.length > 0 ? (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          handleMarkAsRead(n.id);
                          setNotifDropdownOpen(false);
                          navigate('/admin/approvals');
                        }}
                        className={`p-2.5 rounded-xl text-xs cursor-pointer transition flex flex-col space-y-0.5 ${
                          n.read ? 'bg-gray-50/55 hover:bg-gray-50' : 'bg-blue-50/40 border border-blue-50 hover:bg-blue-50/70'
                        }`}
                      >
                        <div className="flex justify-between items-center text-[9px] text-gray-400 font-bold uppercase tracking-wider font-mono">
                          <span>{n.module?.replace(/_/g, ' ') || 'SYSTEM'}</span>
                          <span>{new Date(n.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className={`text-gray-800 font-medium ${!n.read ? 'font-bold' : ''}`}>
                          {n.message}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-gray-400 text-xs">
                      No new administrative notifications.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className="p-2 hover:bg-slate-800 text-red-400 hover:text-red-300 rounded-full transition flex items-center space-x-1"
            title="Logout"
          >
            <LogOut className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      {/* Main Core Section */}
      <div className="flex-1 flex relative">
        
        {/* Sidebar Left Column */}
        <aside 
          className={`bg-slate-800 text-slate-200 w-64 shrink-0 p-4 flex flex-col justify-between fixed lg:sticky top-16 bottom-0 left-0 z-40 transform lg:transform-none transition duration-200 lg:h-[calc(100vh-64px)] ${
            sidebarOpen ? 'translate-x-0 shadow-lg' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="space-y-6">
            <div className="px-2 py-2 border-b border-slate-700 pb-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Administrative Navigation</p>
            </div>

            <nav className="space-y-1.5">
              {allowedItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center space-x-3.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                      isActive 
                        ? 'bg-blue-600 text-white shadow' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                    }`
                  }
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Sidebar bottom indicator */}
          <div className="bg-slate-900 p-3.5 rounded-2xl border border-slate-850 text-[10px] space-y-1">
            <div className="flex items-center space-x-1.5 text-blue-400 font-bold">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Security Level Active</span>
            </div>
            <p className="text-slate-500 font-medium">Session logs are tracked dynamically via local storage security matrices.</p>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden min-h-[calc(100vh-64px)] ml-0 lg:ml-0 bg-slate-50">
          
          {/* Quick Notice Banner if announcement is disabled */}
          {announcement && !announcement.enabled && user.role === 'super_admin' && (
            <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-center justify-between text-xs text-amber-800">
              <div className="flex items-center space-x-2">
                <Bell className="h-4.5 w-4.5 text-amber-600 animate-bounce" />
                <span>The website announcement banner is currently <strong>disabled</strong>. You can enable it anytime in settings.</span>
              </div>
              <Link to="/admin/settings" className="font-bold underline text-amber-900 hover:text-amber-950">Settings</Link>
            </div>
          )}

          {/* Page outlet render with Suspense fallback for lazy loaded admin pages */}
          <React.Suspense fallback={
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-700"></div>
              <p className="text-xs font-medium text-slate-500 font-sans">Loading admin section...</p>
            </div>
          }>
            <Outlet />
          </React.Suspense>
        </main>

      </div>
    </div>
  );
};
