import React, { useEffect, useState } from 'react';
import { 
  Users, Plus, Trash2, ShieldAlert, Check, X, 
  UserPlus, ToggleLeft, ToggleRight, HelpCircle, Lock
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { dbService } from '../../services/db';
import { User, UserRole } from '../../types';

export const UsersManager: React.FC = () => {
  const { user } = useAuth();
  const [admins, setAdmins] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showAdd, setShowAdd] = useState(false);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('sub_admin');
  const [error, setError] = useState('');

  // Password and safe deletion state
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [passwordUser, setPasswordUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const loadAdmins = async () => {
    const data = await dbService.getAdmins();
    setAdmins(data);
    setLoading(false);
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  // Strict route authorization check
  if (user?.role !== 'super_admin') {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-3xl mx-auto animate-bounce">
          ⚠️
        </div>
        <h2 className="text-xl font-bold font-display text-gray-800">Unauthorized Section Access</h2>
        <p className="text-xs text-gray-500">
          Only Super Administrators can manage credentials, create admins, or alter authorization matrices. Your active session lacks permissions.
        </p>
      </div>
    );
  }

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formName.trim()) return setError('Please enter a name.');
    if (!formEmail.trim()) return setError('Please enter an email.');
    if (!formPhone.trim()) return setError('Please enter a phone number.');

    // Duplicate email check
    const duplicate = admins.find(a => a.email.toLowerCase() === formEmail.toLowerCase());
    if (duplicate) return setError('An administrator account with this email already exists.');

    try {
      await dbService.createAdmin({
        name: formName,
        email: formEmail,
        phone: formPhone,
        role: formRole,
        status: 'active'
      });

      setShowAdd(false);
      setFormName('');
      setFormEmail('');
      setFormPhone('');
      setFormRole('sub_admin');
      loadAdmins();
    } catch (err: any) {
      setError(err.message || 'Error occurred while registering administrator.');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: User['status']) => {
    const adminToToggle = admins.find(a => a.id === id);
    if (id === '1' || adminToToggle?.role === 'super_admin') {
      alert('The absolute Super Admins cannot be disabled or lock-out!');
      return;
    }
    const newStatus: User['status'] = currentStatus === 'active' ? 'disabled' : 'active';
    await dbService.updateAdminStatus(id, newStatus);
    loadAdmins();
  };

  const handleRoleChange = async (id: string, currentRole: UserRole) => {
    const adminToToggle = admins.find(a => a.id === id);
    if (id === '1' || adminToToggle?.role === 'super_admin') {
      alert('Super Admin core roles cannot be downgraded!');
      return;
    }
    const targetRole: UserRole = currentRole === 'admin' ? 'sub_admin' : 'admin';
    await dbService.updateAdminRole(id, targetRole);
    loadAdmins();
  };

  const handleResetPassword = (adminUser: User) => {
    setPasswordUser(adminUser);
    setNewPassword('');
    setPasswordError('');
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordUser) return;
    if (newPassword.trim().length < 6) {
      setPasswordError('Password must be at least 6 characters long.');
      return;
    }
    await dbService.updateAdminPassword(passwordUser.id, newPassword.trim());
    setPasswordUser(null);
    loadAdmins();
  };

  const handleDelete = async (id: string) => {
    const adminToToggle = admins.find(a => a.id === id);
    if (id === '1' || adminToToggle?.role === 'super_admin') {
      alert('Super Admin accounts cannot be deleted!');
      return;
    }
    if (user?.role === 'super_admin') {
      try {
        await dbService.deleteAdmin(id);
        loadAdmins();
      } catch (err) {
        console.error('Error deleting admin account:', err);
      }
    } else {
      setDeleteId(id);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black font-display text-gray-900 flex items-center space-x-2">
            <span>👥</span>
            <span>Administrative User Accounts</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Super Admin exclusive portal. Grant roles, disable sessions, reset passwords, and assign sub-admin access rights.
          </p>
        </div>

        <button
          onClick={() => setShowAdd(!showAdd)}
          className="px-5 py-2.5 rounded-full bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow flex items-center space-x-1.5 cursor-pointer"
        >
          <UserPlus className="h-4.5 w-4.5" />
          <span>Register Admin Partner</span>
        </button>
      </div>

      {/* Register Form Panel */}
      {showAdd && (
        <form onSubmit={handleAddSubmit} className="bg-white border border-blue-100 rounded-3xl p-6 shadow-xs max-w-xl space-y-4">
          <div className="border-b border-gray-100 pb-2.5 flex items-center justify-between">
            <h3 className="text-sm font-black text-gray-900">Register Partner Credential</h3>
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded font-mono">SUPABASE CLIENT</span>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 text-xs text-rose-700 font-medium">
              ⚠️ {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-500 uppercase">Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Rahul Patil"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-500 uppercase">WhatsApp Phone *</label>
              <input
                type="tel"
                required
                placeholder="e.g. +91 9123456789"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-500 uppercase">Secure Email *</label>
              <input
                type="email"
                required
                placeholder="e.g. patil@rxmedvision.com"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-500 uppercase">Assigned Authority Role</label>
              <select
                value={formRole}
                onChange={(e) => setFormRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none font-bold text-gray-700"
              >
                <option value="admin">Admin (Can edit PDFs/Plans)</option>
                <option value="sub_admin">Sub Admin (Can view/notes Bookings)</option>
              </select>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 text-[11px] text-slate-500 leading-relaxed font-semibold">
            🔑 <strong>Standard Password Policy:</strong> For demo convenience, registered partners will immediately have password <strong>admin123</strong>. They can triggers reset recoveries anytime later.
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 border border-gray-200 rounded-full text-xs text-gray-500 font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-blue-700 text-white font-bold text-xs"
            >
              Confirm Account
            </button>
          </div>
        </form>
      )}

      {/* Admins Table */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading admin rosters...</div>
      ) : (
        <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-3xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead className="bg-slate-900 text-slate-200 uppercase font-mono tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3.5">Administrative Profile</th>
                  <th className="px-5 py-3.5">Authority Role</th>
                  <th className="px-5 py-3.5">Contact Phone</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Options</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {admins.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-extrabold text-gray-900 text-xs sm:text-sm">{a.name}</p>
                        <p className="text-[10px] text-gray-400 font-mono">{a.email}</p>
                      </div>
                    </td>
                    
                    <td className="px-5 py-4 font-mono text-xs font-bold text-blue-700">
                      {a.id === '1' || a.role === 'super_admin' ? (
                        <span className="text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded">SUPER ADMIN</span>
                      ) : (
                        <button 
                          onClick={() => handleRoleChange(a.id, a.role)}
                          className="hover:underline hover:text-blue-900 text-left capitalize"
                          title="Click to toggle role"
                        >
                          {a.role.replace('_', ' ')} ⇄
                        </button>
                      )}
                    </td>

                    <td className="px-5 py-4 text-xs font-semibold text-gray-500">
                      {a.phone}
                    </td>

                    <td className="px-5 py-4">
                      {a.id === '1' || a.role === 'super_admin' ? (
                        <span className="text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded text-[10px] font-black uppercase">
                          ACTIVE / OWNER
                        </span>
                      ) : (
                        <button
                          onClick={() => handleToggleStatus(a.id, a.status)}
                          className="flex items-center space-x-1 hover:opacity-85"
                          title="Click to toggle status"
                        >
                          {a.status === 'active' ? (
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase px-2 py-0.5 rounded flex items-center">
                              Active <ToggleRight className="h-4 w-4 ml-1.5 text-emerald-600 shrink-0" />
                            </span>
                          ) : (
                            <span className="bg-rose-100 text-rose-800 text-[10px] font-black uppercase px-2 py-0.5 rounded flex items-center">
                              Disabled <ToggleLeft className="h-4 w-4 ml-1.5 text-rose-600 shrink-0" />
                            </span>
                          )}
                        </button>
                      )}
                    </td>

                     <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleResetPassword(a)}
                          className="p-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition cursor-pointer"
                          title="Change Password"
                        >
                          <Lock className="h-4 w-4" />
                        </button>
                        {a.id !== '1' && a.role !== 'super_admin' && (
                          <button
                            onClick={() => handleDelete(a.id)}
                            className="p-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg transition cursor-pointer"
                            title="Delete Admin"
                          >
                            <Trash2 className="h-4 w-4" />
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
      )}

      {/* Change Password Modal */}
      {passwordUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSavePassword} className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-sm w-full space-y-4 shadow-xl">
            <div className="border-b border-gray-100 pb-3">
              <span className="text-[10px] font-black uppercase tracking-widest bg-blue-50 text-blue-800 px-2.5 py-0.5 rounded">
                Credentials manager
              </span>
              <h3 className="font-extrabold text-slate-950 text-sm mt-2">Change Password</h3>
              <p className="text-xs text-slate-500">Updating password for user: <strong>{passwordUser.name}</strong></p>
            </div>

            {passwordError && (
              <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 text-xs text-rose-700 font-medium">
                ⚠️ {passwordError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase">New Secure Password</label>
              <input
                type="text"
                required
                placeholder="Minimum 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPasswordUser(null)}
                className="flex-1 py-1.5 border border-slate-200 rounded-lg text-slate-600 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-1.5 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-lg cursor-pointer"
              >
                Save Password
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete User Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl text-center">
            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center text-xl mx-auto">
              ⚠️
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-950 text-sm">Delete Partner Account?</h3>
              <p className="text-xs text-slate-500 leading-normal">
                Are you sure you want to permanently delete this administrator account? All active authorization sessions will be terminated immediately.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-1.5 border border-slate-200 rounded-lg text-slate-600 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  await dbService.deleteAdmin(deleteId);
                  setDeleteId(null);
                  loadAdmins();
                }}
                className="flex-1 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
