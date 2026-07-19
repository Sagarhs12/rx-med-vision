import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ShieldCheck, Key, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../../services/db';

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Criteria states
  const hasMinLen = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  const getStrength = () => {
    let score = 0;
    if (hasMinLen) score++;
    if (hasUpper) score++;
    if (hasLower) score++;
    if (hasDigit) score++;
    if (hasSpecial) score++;

    if (score <= 2) return { label: 'Weak', color: 'bg-rose-500', text: 'text-rose-600' };
    if (score <= 4) return { label: 'Medium', color: 'bg-amber-500', text: 'text-amber-600' };
    return { label: 'Strong', color: 'bg-emerald-500', text: 'text-emerald-600' };
  };

  const strength = getStrength();

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Pre-validation
    if (!hasMinLen || !hasUpper || !hasLower || !hasDigit || !hasSpecial) {
      setError('Please satisfy all password complexity requirements.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      if (supabase) {
        const { error: authErr } = await supabase.auth.updateUser({ password });
        if (authErr) throw authErr;
        
        // Record in local activity log (if active session remains or best-effort)
        const savedSession = localStorage.getItem('rxmed_session');
        if (savedSession) {
          const u = JSON.parse(savedSession);
          const logs = JSON.parse(localStorage.getItem('rxmed_logs') || '[]');
          logs.unshift({
            id: 'log_' + Math.random().toString(36).substring(2, 9),
            user_id: u.id,
            admin_name: u.name,
            action: 'Password Changed (Recovery Flow)',
            module: 'Settings',
            timestamp: new Date().toISOString()
          });
          localStorage.setItem('rxmed_logs', JSON.stringify(logs));
        }

        setSuccess('Your administrative credentials have been securely updated in Supabase Auth. Redirecting to login...');
      } else {
        // Simulated local fallback password reset
        const savedSession = localStorage.getItem('rxmed_session');
        if (savedSession) {
          const parsed = JSON.parse(savedSession);
          const users = JSON.parse(localStorage.getItem('rxmed_users') || '[]');
          const idx = users.findIndex((x: any) => x.id === parsed.id);
          if (idx !== -1) {
            users[idx].password = password;
            localStorage.setItem('rxmed_users', JSON.stringify(users));
          }
        }
        setSuccess('Local fallback: Password updated successfully. Redirecting to login...');
      }

      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'An error occurred while resetting the password.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 sm:my-20 px-4 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-2xl">🔑</span>
        <h1 className="text-2xl sm:text-3xl font-black font-display text-slate-900">Choose New Password</h1>
        <p className="text-xs text-gray-500 max-w-sm mx-auto">
          Secure your administrative console session. Please define a high-entropy password.
        </p>
      </div>

      <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
        <form onSubmit={handleResetSubmit} className="space-y-6">
          <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-gray-900 uppercase">Supabase Recovery</h2>
            <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase">
              Encrypted
            </span>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 text-xs text-rose-700 font-medium">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-800 font-medium">
              ✨ {success}
            </div>
          )}

          <div className="space-y-4">
            {/* New Password */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-3 pr-10 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50/50 focus:outline-none focus:border-blue-600 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600">Confirm Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50/50 focus:outline-none focus:border-blue-600 font-mono"
              />
            </div>

            {/* Strength Meter */}
            {password.length > 0 && (
              <div className="space-y-2 bg-slate-50/50 border border-slate-100 rounded-2xl p-4">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-gray-500 uppercase">Entropy Strength</span>
                  <span className={strength.text}>{strength.label}</span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${strength.color}`} 
                    style={{ 
                      width: `${
                        (hasMinLen ? 20 : 0) + 
                        (hasUpper ? 20 : 0) + 
                        (hasLower ? 20 : 0) + 
                        (hasDigit ? 20 : 0) + 
                        (hasSpecial ? 20 : 0)
                      }%` 
                    }}
                  />
                </div>

                {/* Complexity checklist */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 mt-2">
                  <span className={`text-[10px] flex items-center gap-1 font-semibold ${hasMinLen ? 'text-emerald-600' : 'text-gray-400'}`}>
                    {hasMinLen ? '✓' : '✗'} Min 8 chars
                  </span>
                  <span className={`text-[10px] flex items-center gap-1 font-semibold ${hasUpper ? 'text-emerald-600' : 'text-gray-400'}`}>
                    {hasUpper ? '✓' : '✗'} Uppercase A-Z
                  </span>
                  <span className={`text-[10px] flex items-center gap-1 font-semibold ${hasLower ? 'text-emerald-600' : 'text-gray-400'}`}>
                    {hasLower ? '✓' : '✗'} Lowercase a-z
                  </span>
                  <span className={`text-[10px] flex items-center gap-1 font-semibold ${hasDigit ? 'text-emerald-600' : 'text-gray-400'}`}>
                    {hasDigit ? '✓' : '✗'} Number 0-9
                  </span>
                  <span className={`text-[10px] flex items-center gap-1 font-semibold ${hasSpecial ? 'text-emerald-600' : 'text-gray-400'}`}>
                    {hasSpecial ? '✓' : '✗'} Special char
                  </span>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-full text-sm shadow-md transition duration-200 cursor-pointer disabled:opacity-50"
          >
            <span>{loading ? 'Updating Credentials...' : 'Confirm Secure Password'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
