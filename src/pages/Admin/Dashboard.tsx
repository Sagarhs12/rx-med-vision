import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Send, Users, FileText, ClipboardList, TrendingUp, Sparkles, 
  CheckCircle, ArrowUpRight, HelpCircle, AlertCircle, Phone, Calendar
} from 'lucide-react';
import { dbService } from '../../services/db';
import { BookingRequest, ContactMessage, PDFProduct, CounsellingPlan } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [pdfs, setPDFs] = useState<PDFProduct[]>([]);
  const [plans, setPlans] = useState<CounsellingPlan[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    const [b, c, p, pl] = await Promise.all([
      dbService.getBookings(),
      dbService.getContacts(),
      dbService.getPDFs(),
      dbService.getPlans()
    ]);
    setBookings(b);
    setContacts(c);
    setPDFs(p);
    setPlans(pl);

    if (user?.role === 'super_admin') {
      try {
        const lg = await dbService.getLogs();
        setLogs(lg);
      } catch (e) {
        console.warn('Logs load failed');
      }
    }

    setLoading(false);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-gray-400">Loading admin statistics...</div>;
  }

  // Calculate metrics
  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter(b => b.status === 'pending').length;
  const totalContacts = contacts.length;
  const unresolvedContacts = contacts.filter(c => c.status === 'pending').length;
  const totalPDFs = pdfs.length;
  const totalPlans = plans.length;

  // Calculate potential value (sum of selected plans in bookings)
  const potentialRevenue = bookings.reduce((sum, b) => {
    const matchedPlan = plans.find(p => p.name === b.selected_plan);
    return sum + (matchedPlan?.price || 0);
  }, 0);

  const recentBookings = bookings.slice(0, 5);
  const recentContacts = contacts.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Welcome Title Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-gray-900 flex items-center space-x-2">
            <span>📊</span>
            <span>Console Overview</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Real-time diagnostics of student bookings, digital downloads, and message enquiries.
          </p>
        </div>
        <div className="inline-flex items-center space-x-1.5 px-4 py-2 bg-blue-50 border border-blue-100 text-blue-800 text-xs font-bold rounded-xl">
          <Sparkles className="h-4 w-4 text-blue-600" />
          <span>Console Sync: ACTIVE</span>
        </div>
      </div>

      {/* Grid of Key Performance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Metric 1 */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-3xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Counselling Bookings</p>
            <h2 className="text-3xl font-extrabold font-display text-gray-900">{totalBookings}</h2>
            <p className="text-[10px] text-amber-600 font-semibold">{pendingBookings} awaiting feedback</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
            <Send className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-3xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Unresolved Queries</p>
            <h2 className="text-3xl font-extrabold font-display text-gray-900">{unresolvedContacts}</h2>
            <p className="text-[10px] text-teal-600 font-semibold">{totalContacts} total submissions</p>
          </div>
          <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl">
            <Users className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-3xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Database PDFs</p>
            <h2 className="text-3xl font-extrabold font-display text-gray-900">{totalPDFs}</h2>
            <p className="text-[10px] text-blue-600 font-semibold">{totalPlans} mentoring tiers live</p>
          </div>
          <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl">
            <FileText className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-3xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Potential Volume</p>
            <h2 className="text-3xl font-extrabold font-display text-slate-900">₹{potentialRevenue.toLocaleString('en-IN')}</h2>
            <p className="text-[10px] text-emerald-600 font-semibold flex items-center space-x-0.5">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Counselling backlog</span>
            </p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <ClipboardList className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Grid Content: Bookings list on Left, message logs on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Card: Recent Bookings */}
        <div className="lg:col-span-7 bg-white border border-gray-100 rounded-3xl p-6 shadow-3xs space-y-4">
          <div className="flex justify-between items-center border-b border-gray-50 pb-3">
            <div>
              <h3 className="font-bold font-display text-gray-900 text-base">Awaiting Counselling Actions</h3>
              <p className="text-[11px] text-gray-400">Recent student profiles requesting WhatsApp booking sheets</p>
            </div>
            <Link to="/admin/bookings" className="text-xs font-bold text-blue-600 hover:underline">View All</Link>
          </div>

          {recentBookings.length > 0 ? (
            <div className="divide-y divide-gray-50 max-h-[420px] overflow-y-auto no-scrollbar pr-1">
              {recentBookings.map((b) => (
                <div key={b.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-gray-900">{b.student_name}</p>
                    <div className="flex items-center space-x-2 text-[10px] text-gray-400 font-semibold">
                      <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-mono font-bold uppercase">
                        {b.exam}
                      </span>
                      <span>Rank: {b.rank}</span>
                    </div>
                  </div>
                  <div className="text-right space-y-1.5">
                    <p className="text-[11px] font-bold text-gray-500">{b.selected_plan.replace('PDF Purchase: ', '')}</p>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-widest ${
                      b.status === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : b.status === 'reviewed'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {b.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400 text-xs">
              🎉 No pending counseling bookings logged yet. All green!
            </div>
          )}
        </div>

        {/* Right Card: Recent Messages */}
        <div className="lg:col-span-5 bg-white border border-gray-100 rounded-3xl p-6 shadow-3xs space-y-4">
          <div className="flex justify-between items-center border-b border-gray-50 pb-3">
            <div>
              <h3 className="font-bold font-display text-gray-900 text-base">Direct Student Queries</h3>
              <p className="text-[11px] text-gray-400">Submissions from contact pages</p>
            </div>
            <Link to="/admin/contacts" className="text-xs font-bold text-teal-600 hover:underline">View All</Link>
          </div>

          {recentContacts.length > 0 ? (
            <div className="divide-y divide-gray-100 max-h-[420px] overflow-y-auto no-scrollbar pr-1">
              {recentContacts.map((c) => (
                <div key={c.id} className="py-3.5 space-y-1">
                  <div className="flex justify-between items-start">
                    <p className="text-xs font-bold text-gray-900">{c.name}</p>
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      c.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {c.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">
                    "{c.message}"
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400 text-xs">
              📩 No contact messages or enquiries registered yet.
            </div>
          )}
        </div>

      </div>

      {/* Super Admin exclusive - Audit Logs list */}
      {user?.role === 'super_admin' && (
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-3xs space-y-4">
          <div className="border-b border-gray-50 pb-3 flex items-center justify-between">
            <div>
              <h3 className="font-bold font-display text-gray-900 text-base">🛡️ Security & Operations Audit Logs</h3>
              <p className="text-[11px] text-gray-400">Real-time chronicle of administrator modifications and database CRUD triggers</p>
            </div>
            <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded">
              SUPER ADMIN VIEW ONLY
            </span>
          </div>

          {logs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-slate-900 text-slate-200 uppercase font-mono tracking-wider text-[9px]">
                  <tr>
                    <th className="px-4 py-2.5">User</th>
                    <th className="px-4 py-2.5">Action Executed</th>
                    <th className="px-4 py-2.5">Module</th>
                    <th className="px-4 py-2.5 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {logs.slice(0, 10).map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3 font-semibold text-gray-900">{log.admin_name}</td>
                      <td className="px-4 py-3 text-gray-600">
                        <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded-md font-medium text-[10px]">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 font-mono text-[10px]">{log.module}</td>
                      <td className="px-4 py-3 text-right text-gray-400 font-medium">
                        {new Date(log.timestamp).toLocaleString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                          day: '2-digit',
                          month: 'short'
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-400 text-xs">
              No log entries recorded in this session.
            </div>
          )}
        </div>
      )}

    </div>
  );
};
