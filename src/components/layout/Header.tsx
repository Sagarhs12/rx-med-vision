import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogIn, LayoutDashboard, LogOut, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { dbService } from '../../services/db';
import { HeaderSettings, NavigationMenuItem } from '../../types';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerSettings, setHeaderSettings] = useState<HeaderSettings | null>(null);
  const [navLinks, setNavLinks] = useState<NavigationMenuItem[]>([]);

  useEffect(() => {
    const fetchData = () => {
      dbService.getHeaderSettings().then(setHeaderSettings);
      dbService.getNavigationMenu().then(menu => {
        setNavLinks(menu.filter(item => item.enabled));
      });
    };
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const isEmoji = (str: string) => {
    return /\p{Emoji}/u.test(str) && str.length <= 4;
  };

  const headerClass = `
    ${headerSettings?.sticky_header ? 'sticky top-0 z-50' : 'relative'} 
    ${headerSettings?.transparent_header ? 'bg-transparent border-none' : 'bg-white border-b border-slate-200 shadow-sm'} 
    h-16 flex items-center transition-all duration-200
  `;

  const customBgStyle = headerSettings?.transparent_header 
    ? undefined 
    : { backgroundColor: headerSettings?.header_bg_color || '#ffffff' };

  const customTextStyle = { color: headerSettings?.header_text_color || '#0f172a' };

  return (
    <header className={headerClass} style={customBgStyle}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex justify-between items-center h-full">
          {/* Dynamic Logo & Identity */}
          <Link 
            to="/" 
            className="flex items-center gap-2"
            id="logo-header"
          >
            {headerSettings?.logo && (
              isEmoji(headerSettings.logo) ? (
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shrink-0">
                  {headerSettings.logo}
                </div>
              ) : (
                headerSettings.logo.startsWith('http') || headerSettings.logo.startsWith('/') ? (
                  <img 
                    src={headerSettings.logo} 
                    alt="Logo" 
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-lg object-contain shrink-0" 
                  />
                ) : (
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black text-lg shrink-0">
                    {headerSettings.logo.substring(0, 2).toUpperCase()}
                  </div>
                )
              )
            )}
            <div className="flex flex-col">
              <span className="font-bold text-base leading-none tracking-tight" style={customTextStyle}>
                {headerSettings?.website_name || 'RX MED VISION'}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold leading-none mt-0.5">
                {headerSettings?.tagline || 'Medical Education Expert'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex space-x-1 xl:space-x-2 items-center">
            {navLinks.map((link) => {
              if (link.path.startsWith('/#')) {
                return (
                  <Link
                    key={link.id}
                    to={link.path}
                    onClick={() => {
                      const el = document.getElementById(link.path.replace('/#', ''));
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth' });
                      } else {
                        navigate('/');
                        setTimeout(() => {
                          document.getElementById(link.path.replace('/#', ''))?.scrollIntoView({ behavior: 'smooth' });
                        }, 100);
                      }
                    }}
                    className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition"
                    style={{ color: headerSettings?.header_text_color ? `${headerSettings.header_text_color}cc` : undefined }}
                  >
                    {link.name}
                  </Link>
                );
              }
              return (
                <NavLink
                  key={link.id}
                  to={link.path}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium transition ${
                      isActive 
                        ? 'text-blue-600 font-semibold' 
                        : 'text-slate-600 hover:text-blue-600'
                    }`
                  }
                  style={({ isActive }) => {
                    if (isActive) return { color: '#2563eb', fontWeight: 600 };
                    return headerSettings?.header_text_color ? { color: `${headerSettings.header_text_color}ee` } : {};
                  }}
                >
                  {link.name}
                </NavLink>
              );
            })}

            {/* Admin Controls / Login */}
            <div className="ml-4 pl-4 border-l border-slate-200 h-4 flex items-center space-x-2">
              {user ? (
                <>
                  <Link
                    to="/admin/dashboard"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md text-xs font-bold uppercase hover:bg-blue-700 transition"
                  >
                    Admin Panel
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="p-1.5 text-slate-500 hover:text-red-600 rounded hover:bg-slate-50 transition"
                    title="Logout"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-md text-xs font-bold uppercase hover:bg-slate-200 transition"
                >
                  {headerSettings?.login_button_text || 'Login'}
                </Link>
              )}
            </div>
          </nav>

          {/* Mobile menu button */}
          <div className="flex lg:hidden items-center space-x-2">
            {user && (
              <Link
                to="/admin/dashboard"
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition"
                title="Admin Dashboard"
              >
                <LayoutDashboard className="h-5 w-5" />
              </Link>
            )}
            {headerSettings?.mobile_menu_enabled && (
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-gray-500 hover:text-blue-600 rounded-full transition"
                style={customTextStyle}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && headerSettings?.mobile_menu_enabled && (
        <div className="absolute top-16 left-0 w-full bg-white border-b border-gray-100 shadow-inner px-4 py-4 space-y-2 max-h-[85vh] overflow-y-auto z-50">
          {navLinks.map((link) => {
            if (link.path.startsWith('/#')) {
              return (
                <Link
                  key={link.id}
                  to={link.path}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    const el = document.getElementById(link.path.replace('/#', ''));
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth' });
                    } else {
                      navigate('/');
                      setTimeout(() => {
                        document.getElementById(link.path.replace('/#', ''))?.scrollIntoView({ behavior: 'smooth' });
                      }, 100);
                    }
                  }}
                  className="block px-4 py-2.5 rounded-lg text-base font-medium text-gray-700 hover:text-blue-700 hover:bg-blue-50 transition"
                >
                  {link.name}
                </Link>
              );
            }
            return (
              <NavLink
                key={link.id}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-lg text-base font-medium transition ${
                    isActive 
                      ? 'text-blue-700 bg-blue-50 font-semibold' 
                      : 'text-gray-700 hover:text-blue-700 hover:bg-gray-50'
                  }`
                }
              >
                {link.name}
              </NavLink>
            );
          })}

          <div className="pt-4 border-t border-gray-100 flex flex-col space-y-2">
            {user ? (
              <>
                <div className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Signed in as: {user.name} ({user.role.replace('_', ' ')})
                </div>
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-blue-600 text-white font-medium"
                >
                  <span>Go to Admin Panel</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2.5 text-left rounded-lg text-red-600 hover:bg-red-50 font-medium transition w-full"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium transition"
              >
                <LogIn className="h-5 w-5" />
                <span>Admin Login</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
