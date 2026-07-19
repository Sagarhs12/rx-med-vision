import React, { useEffect, useState } from 'react';
import { 
  Users, Search, Check, Trash2, Phone, Mail, 
  MessageSquare, Calendar, AlertCircle
} from 'lucide-react';
import { dbService } from '../../services/db';
import { ContactMessage } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export const Contacts: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const loadMessages = async () => {
    const data = await dbService.getContacts();
    setMessages(data);
    setLoading(false);
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleToggleStatus = async (id: string, currentStatus: ContactMessage['status']) => {
    const newStatus: ContactMessage['status'] = currentStatus === 'pending' ? 'resolved' : 'pending';
    await dbService.updateContactStatus(id, newStatus);
    loadMessages();
  };

  const handleDelete = async (id: string) => {
    if (user?.role === 'super_admin') {
      try {
        await dbService.deleteContact(id);
        loadMessages();
      } catch (err) {
        console.error('Error deleting contact enquiry:', err);
      }
    } else {
      setDeleteId(id);
    }
  };

  const filteredMessages = messages.filter((m) => {
    const matchesSearch = 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.phone.includes(searchQuery) ||
      m.message.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = selectedStatus === 'all' || m.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-black font-display text-gray-900 flex items-center space-x-2">
          <span>💬</span>
          <span>Student Enquiry Messages</span>
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Review general queries regarding medical counselling guidelines, syllabus updates, or technical download problems submitted via our portal contact screens.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-6 shadow-3xs grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Search */}
        <div className="relative md:col-span-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by student name, message keyword, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
          />
        </div>

        {/* Status Filter */}
        <div className="md:col-span-4">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
          >
            <option value="all">All Submission States</option>
            <option value="pending">Pending Review</option>
            <option value="resolved">Resolved / Answered</option>
          </select>
        </div>
      </div>

      {/* Messages Feed */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading student logs...</div>
      ) : filteredMessages.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredMessages.map((m) => (
            <div 
              key={m.id} 
              className={`bg-white border rounded-3xl p-6 shadow-3xs flex flex-col justify-between space-y-5 transition ${
                m.status === 'pending' ? 'border-amber-100 bg-amber-50/10' : 'border-gray-100'
              }`}
            >
              <div className="space-y-3">
                {/* Header info */}
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <h3 className="font-extrabold text-gray-900 text-sm sm:text-base">{m.name}</h3>
                    <p className="text-[10px] text-gray-400 font-semibold font-mono flex items-center">
                      <Calendar className="h-3 w-3 mr-1" />
                      <span>{new Date(m.created_at).toLocaleString()}</span>
                    </p>
                  </div>

                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-widest ${
                    m.status === 'pending' ? 'bg-amber-100 text-amber-800 animate-pulse' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {m.status}
                  </span>
                </div>

                {/* Body message content */}
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-xs text-gray-700 leading-relaxed font-medium">
                  "{m.message}"
                </div>

                {/* Sub info */}
                <div className="grid grid-cols-2 gap-3 text-[11px] text-gray-500 font-bold border-t border-gray-50 pt-3">
                  <p className="flex items-center"><Phone className="h-3.5 w-3.5 mr-1.5 text-blue-500 shrink-0" /> {m.phone}</p>
                  <p className="flex items-center truncate"><Mail className="h-3.5 w-3.5 mr-1.5 text-teal-500 shrink-0" /> {m.email}</p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 pt-2 border-t border-gray-50">
                <button
                  onClick={() => handleToggleStatus(m.id, m.status)}
                  className={`flex-1 py-2 rounded-full font-bold text-xs shadow-3xs transition cursor-pointer flex items-center justify-center space-x-1 ${
                    m.status === 'pending'
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{m.status === 'pending' ? 'Mark Resolved' : 'Mark Pending'}</span>
                </button>
                
                <button
                  onClick={() => handleDelete(m.id)}
                  className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-full shadow-3xs transition cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-dashed border-gray-200 rounded-3xl space-y-4 max-w-xl mx-auto p-8 shadow-3xs">
          <AlertCircle className="h-10 w-10 text-gray-300 mx-auto" />
          <h3 className="text-lg font-bold font-display text-gray-800">No Enquiries Registered</h3>
          <p className="text-xs text-gray-500">
            No contact queries correspond to the filter selection. All incoming tickets have been processed.
          </p>
        </div>
      )}

      {/* Delete Contact Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl text-center">
            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center text-xl mx-auto">
              ⚠️
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-950 text-sm">Delete Contact Enquiry?</h3>
              <p className="text-xs text-slate-500 leading-normal">
                Are you sure you want to permanently delete this student enquiry message? This action is irreversible.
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
                  await dbService.deleteContact(deleteId);
                  setDeleteId(null);
                  loadMessages();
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
