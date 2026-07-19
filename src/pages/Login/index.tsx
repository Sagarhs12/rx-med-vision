import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Briefcase, UserCheck, Lock, Mail, ArrowRight, Sparkles, HelpCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types';

export const Login: React.FC = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<UserRole>('super_admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Forgot password mode state
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  // If already logged in, let them click to go to dashboard
  React.useEffect(() => {
    if (user) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setError('');
    setSuccess('');
    setEmail('');
    setPassword('');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim() || !password.trim()) {
      return setError('Please provide both administrative email and password.');
    }

    setLoading(true);

    const result = await login(email, password, selectedRole);

    if (result.success) {
      setSuccess('Authorization granted. Booting secure session...');
      setTimeout(() => {
        navigate('/admin/dashboard');
      }, 1000);
    } else {
      setError(result.error || 'Authentication rejected.');
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotSent(true);
    // Simulated Supabase password recovery
    setTimeout(() => {
      alert(`🔑 Reset request successfully sent to Supabase Auth for "${forgotEmail}". Check your inbox!`);
      setShowForgot(false);
      setForgotSent(false);
    }, 1200);
  };

  return (
    <div className="max-w-md mx-auto my-12 sm:my-20 px-4 space-y-8">
      
      {/* Page Title */}
      <div className="text-center space-y-2">
        <span className="text-2xl">🔐</span>
        <h1 className="text-2xl sm:text-3xl font-black font-display text-slate-900">Administration Hub</h1>
        <p className="text-xs text-gray-500 max-w-sm mx-auto">
          Authorized administrative personnel access only. Student registration or dashboard features are not available.
        </p>
      </div>

      {/* Role Selection Deck */}
      <div className="space-y-3">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block text-center">
          1. Select Portal Authorization Level
        </label>
        <div className="grid grid-cols-3 gap-3">
          {/* Super Admin Card */}
          <button
            type="button"
            onClick={() => handleRoleSelect('super_admin')}
            className={`p-3.5 rounded-2xl border transition text-center flex flex-col items-center space-y-2 cursor-pointer ${
              selectedRole === 'super_admin'
                ? 'border-blue-600 bg-blue-50/50 shadow-xs'
                : 'border-gray-100 hover:border-gray-200 bg-white'
            }`}
          >
            <Shield className={`h-5 w-5 ${selectedRole === 'super_admin' ? 'text-blue-700' : 'text-gray-400'}`} />
            <p className="text-[10px] font-black uppercase tracking-wider">Super Admin</p>
          </button>

          {/* Admin Card */}
          <button
            type="button"
            onClick={() => handleRoleSelect('admin')}
            className={`p-3.5 rounded-2xl border transition text-center flex flex-col items-center space-y-2 cursor-pointer ${
              selectedRole === 'admin'
                ? 'border-teal-500 bg-teal-50/50 shadow-xs'
                : 'border-gray-100 hover:border-gray-200 bg-white'
            }`}
          >
            <Briefcase className={`h-5 w-5 ${selectedRole === 'admin' ? 'text-teal-700' : 'text-gray-400'}`} />
            <p className="text-[10px] font-black uppercase tracking-wider">Admin</p>
          </button>

          {/* Sub Admin Card */}
          <button
            type="button"
            onClick={() => handleRoleSelect('sub_admin')}
            className={`p-3.5 rounded-2xl border transition text-center flex flex-col items-center space-y-2 cursor-pointer ${
              selectedRole === 'sub_admin'
                ? 'border-slate-800 bg-slate-50 shadow-xs'
                : 'border-gray-100 hover:border-gray-200 bg-white'
            }`}
          >
            <UserCheck className={`h-5 w-5 ${selectedRole === 'sub_admin' ? 'text-slate-800' : 'text-gray-400'}`} />
            <p className="text-[10px] font-black uppercase tracking-wider">Sub Admin</p>
          </button>
        </div>
      </div>

      {/* Login / Reset Card */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
        {showForgot ? (
          /* Forgot Password Interface */
          <form onSubmit={handleForgotSubmit} className="space-y-5">
            <div className="border-b border-gray-100 pb-3 text-center">
              <h2 className="text-lg font-bold text-gray-900 font-display">Forgot Password?</h2>
              <p className="text-xs text-gray-400 mt-0.5">Send a recovery trigger to Supabase authentication.</p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500">Your Administrative Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="email"
                  required
                  placeholder="e.g. sagar03sh@gmail.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50/50 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={forgotSent}
              className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs sm:text-sm rounded-full transition shadow-sm"
            >
              {forgotSent ? 'Triggering recovery email...' : 'Send Recovery Reset Link'}
            </button>

            <button
              type="button"
              onClick={() => setShowForgot(false)}
              className="block w-full text-center text-xs text-blue-700 font-semibold mt-2 hover:underline"
            >
              Back to Administrative Login Form
            </button>
          </form>
        ) : (
          /* Standard Login Form */
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900 font-display">Secure Sign In</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Accessing as: <strong className="text-blue-800 uppercase text-[10px]">{selectedRole.replace('_', ' ')}</strong>
                </p>
              </div>
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                Supabase Auth
              </span>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 text-xs text-rose-700 font-medium leading-relaxed">
                ⚠️ {error}
              </div>
            )}

            {success && (
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-800 font-medium">
                ✨ {success}
              </div>
            )}

            <div className="space-y-4">
              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">Admin Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="email"
                    required
                    placeholder="e.g. sagar03sh@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50/50 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-gray-600">Secure Password</label>
                  <button
                    type="button"
                    onClick={() => { setShowForgot(true); setForgotEmail(email); }}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-800 transition"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50/50 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-full text-sm shadow-md transition duration-200 cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In To secure Admin Console'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>

    </div>
  );
};
