import React, { useEffect, useState } from 'react';
import { 
  Send, Search, Check, RefreshCw, X, Eye, EyeOff, 
  Trash2, Phone, Mail, Award, BookOpen, AlertCircle, Download
} from 'lucide-react';
import { dbService } from '../../services/db';
import { BookingRequest } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export const Bookings: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExam, setSelectedExam] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [loading, setLoading] = useState(true);

  // Notes editing states
  const [activeBooking, setActiveBooking] = useState<BookingRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState<BookingRequest['status']>('pending');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleExportCSV = () => {
    if (filteredBookings.length === 0) {
      alert('No booking records to export.');
      return;
    }
    const headers = ['Booking ID', 'Student Name', 'Phone', 'Email', 'Selected Plan', 'Entrance Exam', 'Rank', 'Marks', 'Preferred Course', 'Preferred College', 'Status', 'Date', 'Admin Notes'];
    const rows = filteredBookings.map(b => [
      b.id,
      b.student_name,
      b.phone,
      b.email,
      b.selected_plan,
      b.exam,
      b.rank,
      b.marks,
      b.preferred_course,
      b.preferred_college || '',
      b.status,
      new Date(b.created_at).toLocaleDateString(),
      (b.admin_notes || '').replace(/"/g, '""')
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Counselling_Bookings_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const loadBookings = async () => {
    const data = await dbService.getBookings();
    setBookings(data);
    setLoading(false);
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleUpdateClick = (b: BookingRequest) => {
    setActiveBooking(b);
    setAdminNotes(b.admin_notes || '');
    setUpdatingStatus(b.status);
  };

  const handleSaveUpdate = async () => {
    if (!activeBooking) return;
    await dbService.updateBooking(activeBooking.id, updatingStatus, adminNotes);
    setActiveBooking(null);
    loadBookings();
  };

  const handleDelete = async (id: string) => {
    if (user?.role === 'super_admin') {
      try {
        await dbService.deleteBooking(id);
        loadBookings();
      } catch (err) {
        console.error('Error deleting booking:', err);
      }
    } else {
      setDeleteId(id);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch = 
      b.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.phone.includes(searchQuery) ||
      b.selected_plan.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesExam = selectedExam === 'all' || b.exam === selectedExam;
    const matchesStatus = selectedStatus === 'all' || b.status === selectedStatus;

    return matchesSearch && matchesExam && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black font-display text-gray-900 flex items-center space-x-2">
            <span>📋</span>
            <span>Student Counselling Bookings</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Review and track student counseling entrance rank profiles, exam choices, and direct WhatsApp consult status logs.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 border border-gray-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
        >
          <Download className="h-4 w-4 text-gray-500" />
          <span>Export to CSV</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-6 shadow-3xs grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Search */}
        <div className="relative md:col-span-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by student name, plan, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
          />
        </div>

        {/* Exam Filter */}
        <div className="md:col-span-3">
          <select
            value={selectedExam}
            onChange={(e) => setSelectedExam(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
          >
            <option value="all">All Entrance Exams</option>
            <option value="NEET UG">NEET UG</option>
            <option value="KCET">KCET</option>
            <option value="COMEDK">COMEDK</option>
          </select>
        </div>

        {/* Status Filter */}
        <div className="md:col-span-3">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
          >
            <option value="all">All Booking States</option>
            <option value="pending">Pending</option>
            <option value="reviewed">Reviewed</option>
            <option value="contacted">Contacted</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Bookings Table / Deck */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Syncing database entries...</div>
      ) : filteredBookings.length > 0 ? (
        <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-3xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead className="bg-slate-900 text-slate-200 uppercase font-mono tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3.5">Student Profile</th>
                  <th className="px-5 py-3.5">Selected Plan</th>
                  <th className="px-5 py-3.5">Exam Credentials</th>
                  <th className="px-5 py-3.5">Target & Course</th>
                  <th className="px-5 py-3.5">Consult Status</th>
                  <th className="px-5 py-3.5 text-right">Options</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/50 transition">
                    {/* Student Name */}
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        <p className="font-extrabold text-gray-900 text-xs sm:text-sm">{b.student_name}</p>
                        <div className="space-y-0.5 text-[10px] text-gray-500 font-semibold">
                          <p className="flex items-center"><Phone className="h-3 w-3 mr-1" /> {b.phone}</p>
                          <p className="flex items-center"><Mail className="h-3 w-3 mr-1" /> {b.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Selected Plan */}
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-800 text-xs">{b.selected_plan}</p>
                      <p className="text-[10px] text-gray-400 font-semibold font-mono">ID: {b.id}</p>
                    </td>

                    {/* Entrance Details */}
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[9px] font-black uppercase font-mono">
                          {b.exam}
                        </span>
                        <p className="text-[11px] font-bold text-gray-800">Rank: {b.rank}</p>
                        <p className="text-[10px] font-semibold text-gray-400">Score: {b.marks}</p>
                      </div>
                    </td>

                    {/* Course Preference */}
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        <span className="px-2 py-0.5 bg-teal-50 text-teal-700 rounded text-[9px] font-black uppercase">
                          {b.preferred_course}
                        </span>
                        <p className="text-[10px] text-gray-500 font-semibold leading-relaxed line-clamp-1">
                          Pref: {b.preferred_college || 'None specified'}
                        </p>
                      </div>
                    </td>

                    {/* Status & notes indicator */}
                    <td className="px-5 py-4">
                      <div className="space-y-1.5">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-widest ${
                          b.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : b.status === 'reviewed'
                              ? 'bg-blue-100 text-blue-800'
                              : b.status === 'contacted'
                                ? 'bg-indigo-100 text-indigo-800'
                                : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {b.status}
                        </span>
                        {b.admin_notes && (
                          <p className="text-[10px] text-emerald-600 font-semibold flex items-center">
                            <Check className="h-3.5 w-3.5 mr-0.5" /> Notes Logged
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleUpdateClick(b)}
                          className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 hover:text-blue-800 rounded-lg transition"
                          title="View / Update Notes"
                        >
                          <Eye className="h-4.5 w-4.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(b.id)}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-800 rounded-lg transition"
                          title="Delete"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-dashed border-gray-200 rounded-3xl space-y-4 max-w-xl mx-auto p-8 shadow-3xs">
          <AlertCircle className="h-10 w-10 text-gray-300 mx-auto" />
          <h3 className="text-lg font-bold font-display text-gray-800">No Student Records Found</h3>
          <p className="text-xs text-gray-500">
            No bookings match your selected combination of filters. Try resetting the dropdowns or search string.
          </p>
        </div>
      )}

      {/* Booking Management Drawer/Modal Backdrop */}
      {activeBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl relative">
            <button 
              onClick={() => setActiveBooking(null)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="border-b border-gray-100 pb-3">
              <span className="text-[10px] font-black uppercase tracking-widest bg-blue-50 text-blue-800 px-2.5 py-0.5 rounded">
                Action Manager
              </span>
              <h2 className="text-lg font-extrabold font-display text-gray-900 mt-2">
                Counselling Profile: {activeBooking.student_name}
              </h2>
              <p className="text-xs text-gray-400">Registered on: {new Date(activeBooking.created_at).toLocaleDateString()}</p>
            </div>

            {/* General student summary profile */}
            <div className="bg-gray-50 p-4 rounded-2xl grid grid-cols-2 gap-3 text-xs leading-normal font-semibold text-gray-600">
              <p>📱 Phone: <strong className="text-gray-900">{activeBooking.phone}</strong></p>
              <p>🎯 Quota Category: <strong className="text-gray-900">{activeBooking.category}</strong></p>
              <p>⭐ Rank: <strong className="text-gray-900">{activeBooking.rank}</strong></p>
              <p>📊 Score: <strong className="text-gray-900">{activeBooking.marks}</strong></p>
              <div className="col-span-2 pt-1 border-t border-gray-100 mt-1">
                <p>🙋 Question/Doubt: <strong className="text-gray-800 font-normal italic">"{activeBooking.question || 'None'}"</strong></p>
              </div>
            </div>

            {/* Edit Status */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase">Consultation Status</label>
              <select
                value={updatingStatus}
                onChange={(e) => setUpdatingStatus(e.target.value as BookingRequest['status'])}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none"
              >
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="contacted">Contacted</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {/* Edit Notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase">Private Coordinator Notes</label>
              <textarea
                rows={4}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Log option entries locked, mock checks, parent communication details, etc..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none resize-none"
              ></textarea>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveBooking(null)}
                className="flex-1 py-2 rounded-full border border-gray-200 text-gray-500 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveUpdate}
                className="flex-1 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-full shadow-xs cursor-pointer"
              >
                Save Log Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl text-center">
            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center text-xl mx-auto">
              ⚠️
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-950 text-sm">Delete Booking Request?</h3>
              <p className="text-xs text-slate-500 leading-normal">
                Are you sure you want to permanently delete this student's counselling record? This action cannot be undone.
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
                  await dbService.deleteBooking(deleteId);
                  setDeleteId(null);
                  loadBookings();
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
