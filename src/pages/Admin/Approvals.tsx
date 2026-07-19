import React, { useEffect, useState } from 'react';
import { 
  CheckCircle, XCircle, AlertCircle, Clock, Filter, Search, 
  Eye, CornerDownLeft, MessageSquare, Send, Calendar, History,
  ShieldAlert, RefreshCw, FileText, LayoutGrid, Image, Layers,
  ChevronDown, ChevronRight, User, ArrowLeftRight, Check, Play,
  Download
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { dbService } from '../../services/db';
import { ContentDraft, DraftStatus, ApprovalModule, ContentVersion, ApprovalComment } from '../../types';

export const Approvals: React.FC = () => {
  const { user } = useAuth();
  const [drafts, setDrafts] = useState<ContentDraft[]>([]);
  const [versions, setVersions] = useState<ContentVersion[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('pending_review');

  // Detail Modal / Comparison panel state
  const [selectedDraft, setSelectedDraft] = useState<ContentDraft | null>(null);
  const [comments, setComments] = useState<ApprovalComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [commentType, setCommentType] = useState<ApprovalComment['type']>('general');
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);
  const [scheduledPublish, setScheduledPublish] = useState('');
  const [isScheduling, setIsScheduling] = useState(false);

  // Active view tab: 'drafts' or 'versions'
  const [activeSubTab, setActiveSubTab] = useState<'drafts' | 'versions'>('drafts');

  const loadData = async () => {
    setLoading(true);
    try {
      const [allDrafts, allVersions] = await Promise.all([
        dbService.getDrafts(),
        dbService.getVersions()
      ]);
      setDrafts(allDrafts);
      setVersions(allVersions);
    } catch (err) {
      console.error('Failed loading workflow lists', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectDraft = async (draft: ContentDraft) => {
    setSelectedDraft(draft);
    setIsRejecting(false);
    setIsScheduling(false);
    setRejectionReason('');
    setScheduledPublish(draft.scheduled_publish_time || '');
    try {
      const cmts = await dbService.getComments(draft.id);
      setComments(cmts);
    } catch (e) {
      console.warn('Error loading draft comments', e);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDraft || !newComment.trim() || !user) return;

    try {
      const added = await dbService.createComment({
        draft_id: selectedDraft.id,
        author_id: user.id,
        author_name: user.name,
        author_role: user.role,
        comment: newComment.trim(),
        type: commentType
      });
      setComments([...comments, added]);
      setNewComment('');
      setCommentType('general');
    } catch (err) {
      console.error('Comment creation failed', err);
    }
  };

  const handleActionDraft = async (status: DraftStatus, customComments?: string) => {
    if (!selectedDraft || !user) return;
    try {
      const result = await dbService.updateDraftStatus(
        selectedDraft.id,
        status,
        customComments || rejectionReason || undefined,
        scheduledPublish || undefined,
        { id: user.id, name: user.name }
      );
      if (result) {
        setSelectedDraft(null);
        setIsRejecting(false);
        setIsScheduling(false);
        loadData();
      }
    } catch (err) {
      alert('Error updating draft status');
    }
  };

  const handleRestoreVersion = async (version: ContentVersion) => {
    if (!user) return;
    const confirmRestore = window.confirm(
      `Are you sure you want to restore Version #${version.version_number} of ${version.module.replace('_', ' ')}? This will overwrite the live settings immediately.`
    );
    if (!confirmRestore) return;

    try {
      const success = await dbService.restoreVersion(version.id, { id: user.id, name: user.name });
      if (success) {
        alert(`Successfully rolled back to Version #${version.version_number}!`);
        loadData();
      } else {
        alert('Failed restoring version history point.');
      }
    } catch (err) {
      console.error('Rollback failed', err);
    }
  };

  // Filter computation
  const filteredDrafts = drafts.filter(draft => {
    const matchesSearch = 
      draft.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      draft.requested_by_name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesModule = selectedModule === 'all' || draft.module === selectedModule;
    const matchesUser = selectedUser === 'all' || draft.requested_by_id === selectedUser;
    const matchesStatus = selectedStatus === 'all' || draft.status === selectedStatus;

    return matchesSearch && matchesModule && matchesUser && matchesStatus;
  });

  // Get unique users who requested drafts
  const requestUsers = Array.from(new Set(drafts.map(d => JSON.stringify({ id: d.requested_by_id, name: d.requested_by_name })))).map((s: any) => JSON.parse(s));

  const getPriorityColor = (priority: string) => {
    if (priority === 'high') return 'bg-rose-50 border-rose-200 text-rose-700';
    if (priority === 'medium') return 'bg-amber-50 border-amber-200 text-amber-700';
    return 'bg-blue-50 border-blue-200 text-blue-700';
  };

  const getStatusIconAndColor = (status: DraftStatus) => {
    switch (status) {
      case 'published':
        return { icon: CheckCircle, color: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
      case 'approved':
        return { icon: CheckCircle, color: 'bg-indigo-50 text-indigo-800 border-indigo-200' };
      case 'pending_review':
        return { icon: Clock, color: 'bg-amber-50 text-amber-800 border-amber-200' };
      case 'rejected':
        return { icon: XCircle, color: 'bg-rose-50 text-rose-800 border-rose-200' };
      case 'archived':
        return { icon: Layers, color: 'bg-slate-50 text-slate-800 border-slate-200' };
      default:
        return { icon: AlertCircle, color: 'bg-gray-50 text-gray-800 border-gray-200' };
    }
  };

  // Helper to diff object keys side-by-side or format for readable UI
  const renderProposedChangesDiff = (current: any, proposed: any) => {
    const isDeletion = !proposed || (typeof proposed === 'object' && Object.keys(proposed).length === 0);
    
    if (isDeletion && current) {
      return (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl">
          <div className="flex items-start space-x-3">
            <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-black text-rose-800 uppercase tracking-wider">Permanent Deletion Request</h4>
              <p className="text-xs text-rose-700 mt-1">
                If approved, this item will be permanently removed from the live website database.
              </p>
              <div className="mt-3 p-3 bg-white/60 border border-rose-100 rounded-xl max-w-md">
                <span className="text-[10px] font-black text-rose-600 uppercase tracking-widest block mb-1">Item Title / ID</span>
                <p className="text-xs font-bold text-gray-900">{current.title || current.name || current.id || 'Unnamed Item'}</p>
                {current.category && <p className="text-[10px] text-gray-500 mt-0.5">Category: {current.category}</p>}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (!proposed) return <p className="text-gray-400 text-xs italic">No proposed payload detected.</p>;
    
    // Case 1: Simple text fields or strings
    if (typeof proposed === 'string') {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3 bg-red-50 border border-red-100 rounded-xl">
            <span className="text-[10px] font-bold text-red-700 uppercase block mb-1">Current Version</span>
            <p className="text-xs text-red-800 break-words font-mono">{current || '(Empty / New Entry)'}</p>
          </div>
          <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl">
            <span className="text-[10px] font-bold text-emerald-700 uppercase block mb-1">Proposed Revision</span>
            <p className="text-xs text-emerald-800 break-words font-mono">{proposed}</p>
          </div>
        </div>
      );
    }

    // Case 2: Structured objects (Settings, Plan details, PDF fields, etc.)
    const keys = Array.from(new Set([...Object.keys(current || {}), ...Object.keys(proposed || {})]));
    
    return (
      <div className="space-y-2 border border-gray-100 rounded-2xl overflow-hidden text-xs">
        <div className="grid grid-cols-3 bg-slate-900 text-slate-200 p-2.5 font-bold text-[10px] uppercase font-mono tracking-wider">
          <div>Parameter Name</div>
          <div>Current Live Value</div>
          <div>Proposed New Value</div>
        </div>
        <div className="divide-y divide-gray-50 max-h-96 overflow-y-auto">
          {keys.map(key => {
            if (key === 'id' || key === 'created_at' || key === 'updated_at') return null;
            
            const liveVal = current?.[key];
            const proposedVal = proposed?.[key];
            const isChanged = JSON.stringify(liveVal) !== JSON.stringify(proposedVal);

            // Hide arrays from raw lists or stringify arrays
            const formatVal = (v: any) => {
              if (v === null || v === undefined) return <span className="text-gray-400 font-medium">None</span>;
              if (Array.isArray(v)) return v.join(', ');
              if (typeof v === 'boolean') return v ? '🟢 YES' : '🔴 NO';
              if (typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http') && (v.includes('png') || v.includes('jpg') || v.includes('jpeg') || v.includes('svg')))) {
                return (
                  <div className="flex items-center space-x-1.5 py-1">
                    <img src={v} referrerPolicy="no-referrer" alt="Thumbnail Preview" className="h-10 w-10 object-cover rounded-md border border-gray-100" />
                    <span className="text-[9px] text-gray-400 truncate max-w-32">{v}</span>
                  </div>
                );
              }
              return String(v);
            };

            return (
              <div 
                key={key} 
                className={`grid grid-cols-3 p-2.5 items-center ${
                  isChanged ? 'bg-amber-50/40 font-semibold' : 'text-gray-500'
                }`}
              >
                <div className="font-bold text-gray-800 font-mono capitalize text-[10.5px]">
                  {key.replace(/_/g, ' ')}
                  {isChanged && <span className="ml-1 text-[9px] text-amber-700 bg-amber-100 px-1 py-0.2 rounded font-black">EDITED</span>}
                </div>
                <div className="break-words font-medium truncate max-w-[200px]" title={String(liveVal || '')}>
                  {formatVal(liveVal)}
                </div>
                <div className={`break-words font-bold ${isChanged ? 'text-emerald-700' : 'text-gray-600'}`}>
                  {formatVal(proposedVal)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black font-display text-gray-900 flex items-center space-x-2">
            <span>🛡️</span>
            <span>CMS Editorials & Change Approvals</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Super Admin dashboard to review proposed changes, inspect code/asset diffs, schedule publishing windows, and roll back content.
          </p>
        </div>
        
        <button
          onClick={loadData}
          className="flex items-center space-x-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Synchronize Live Data</span>
        </button>
      </div>

      {/* Internal Routing Sub Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveSubTab('drafts')}
          className={`px-5 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition flex items-center space-x-2 cursor-pointer ${
            activeSubTab === 'drafts'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
          <span>Pending Draft Reviews ({drafts.filter(d => d.status === 'pending_review').length})</span>
        </button>
        {user?.role === 'super_admin' && (
          <button
            onClick={() => setActiveSubTab('versions')}
            className={`px-5 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition flex items-center space-x-2 cursor-pointer ${
              activeSubTab === 'versions'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <History className="h-4 w-4" />
            <span>Version History & Rollbacks ({versions.length})</span>
          </button>
        )}
      </div>

      {activeSubTab === 'drafts' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT: Filters and List of Drafts */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Filters panel */}
            <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-3xs space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-gray-800 border-b border-gray-50 pb-2">
                <span className="flex items-center space-x-1">
                  <Filter className="h-3.5 w-3.5 text-blue-600" />
                  <span>Filtering Operations</span>
                </span>
                <span className="text-[10px] font-black uppercase text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                  {filteredDrafts.length} matches
                </span>
              </div>

              {/* Search bar */}
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search changes by keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-100 rounded-xl text-xs bg-gray-50/50 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Module selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Module</label>
                  <select
                    value={selectedModule}
                    onChange={(e) => setSelectedModule(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-gray-100 rounded-lg text-xs bg-gray-50/50 text-gray-700"
                  >
                    <option value="all">All Modules</option>
                    <option value="website_settings">Website Settings</option>
                    <option value="homepage_content">Homepage Content</option>
                    <option value="hero_banner">Hero Banner</option>
                    <option value="pdf_products">PDF Products</option>
                    <option value="pdf_bundles">PDF Bundles</option>
                    <option value="counselling_plans">Counselling Plans</option>
                    <option value="contact_details">Contact Details</option>
                    <option value="announcements">Announcements</option>
                    <option value="branding">Branding & Identity</option>
                    <option value="youtube_videos">YouTube Videos</option>
                    <option value="youtube_channel">YouTube Channel</option>
                  </select>
                </div>

                {/* Status selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Status</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-gray-100 rounded-lg text-xs bg-gray-50/50 text-gray-700"
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending_review">Pending Review</option>
                    <option value="draft">Drafts</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
            </div>

            {/* List of Proposals */}
            <div className="space-y-3">
              {filteredDrafts.length > 0 ? (
                filteredDrafts.map((draft) => {
                  const sc = getStatusIconAndColor(draft.status);
                  const Icon = sc.icon;
                  const isSelected = selectedDraft?.id === draft.id;

                  return (
                    <div
                      key={draft.id}
                      onClick={() => handleSelectDraft(draft)}
                      className={`p-4 rounded-3xl border transition cursor-pointer text-left relative ${
                        isSelected 
                          ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                          : 'bg-white text-slate-800 border-gray-100 shadow-3xs hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        {/* Module header token */}
                        <span className={`text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded ${
                          isSelected ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {draft.module.replace(/_/g, ' ')}
                        </span>

                        {/* Status token */}
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${sc.color} flex items-center space-x-1 shrink-0`}>
                          <Icon className="h-3 w-3 shrink-0" />
                          <span>{draft.status.replace(/_/g, ' ')}</span>
                        </span>
                      </div>

                      {/* Proposal Title details */}
                      <p className={`font-black text-xs sm:text-sm mt-2 font-display leading-snug ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                        {draft.title}
                      </p>

                      <div className="flex items-center justify-between mt-3.5 border-t border-dashed border-gray-100/20 pt-2.5">
                        <div className="flex items-center space-x-1 text-[10px] text-gray-400 font-semibold">
                          <User className="h-3 w-3" />
                          <span className="truncate max-w-28">{draft.requested_by_name}</span>
                        </div>
                        <span className="text-[9px] text-gray-400 font-mono font-bold">
                          {new Date(draft.updated_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>

                      {/* Priority strip */}
                      <span className={`absolute right-4 bottom-14 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded-md ${getPriorityColor(draft.priority)}`}>
                        {draft.priority} PRIORITY
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white border border-gray-100 rounded-3xl p-8 text-center text-gray-400 text-xs">
                  No proposed revisions match active filtering parameters.
                </div>
              )}
            </div>

          </div>

          {/* RIGHT: Selected Draft Detailed Diff & Decision Panel */}
          <div className="lg:col-span-7">
            {selectedDraft ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-3xs space-y-6 text-left">
                
                {/* Draft Header details */}
                <div className="border-b border-gray-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-mono font-black uppercase text-blue-700 bg-blue-50 px-2.5 py-1 rounded">
                      Proposal: {selectedDraft.module.replace(/_/g, ' ')}
                    </span>
                    <h2 className="font-extrabold text-lg font-display text-gray-900 mt-1.5">{selectedDraft.title}</h2>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Requested by <strong>{selectedDraft.requested_by_name}</strong> on {new Date(selectedDraft.created_at).toLocaleString()}
                    </p>
                  </div>

                  <span className={`text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full border ${getPriorityColor(selectedDraft.priority)}`}>
                    {selectedDraft.priority} priority
                  </span>
                </div>

                {/* COMPARATIVE SECTION */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 text-xs font-black text-slate-800">
                    <ArrowLeftRight className="h-4.5 w-4.5 text-blue-700" />
                    <span>Visual Side-by-Side Change Comparison</span>
                  </div>

                  {renderProposedChangesDiff(selectedDraft.current_data, selectedDraft.proposed_data)}
                </div>

                {/* SCHEDULE WINDOWS PANEL */}
                {selectedDraft.scheduled_publish_time && (
                  <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-blue-700 shrink-0" />
                    <div className="text-xs text-blue-900">
                      <p className="font-bold">⏰ Scheduled Publication Pending</p>
                      <p className="mt-0.5 text-[11px] text-blue-700 font-medium">
                        This content will automatically deploy live on <strong>{new Date(selectedDraft.scheduled_publish_time).toLocaleString()}</strong>.
                      </p>
                    </div>
                  </div>
                )}

                {/* COMMENTS STREAM */}
                <div className="space-y-3.5 border-t border-gray-150 pt-5">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-800">
                    <span className="flex items-center space-x-1.5">
                      <MessageSquare className="h-4 w-4 text-blue-700" />
                      <span>Review Comments Feed ({comments.length})</span>
                    </span>
                  </div>

                  {comments.length > 0 ? (
                    <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                      {comments.map((c) => (
                        <div key={c.id} className="p-3 bg-gray-50 rounded-2xl text-xs space-y-1">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-extrabold text-gray-800">
                              {c.author_name} 
                              <span className="ml-1 text-[8.5px] font-black uppercase text-slate-400">({c.author_role.replace('_', ' ')})</span>
                            </span>
                            <span className="text-gray-400 font-medium">{new Date(c.created_at).toLocaleDateString()}</span>
                          </div>
                          <p className="text-gray-600 font-medium leading-normal">{c.comment}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-gray-400 font-medium">No comments logged on this draft.</p>
                  )}

                  {/* Add Comment Input */}
                  <form onSubmit={handleAddComment} className="flex gap-2.5 items-end">
                    <div className="flex-1 space-y-1 text-left">
                      <input
                        type="text"
                        required
                        placeholder="Type review note, checklist feedback..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-100 rounded-xl text-xs focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <button
                      type="submit"
                      className="p-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl shadow-xs transition cursor-pointer shrink-0"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>

                {/* SUPER ADMIN CONTROL DECISION CENTER */}
                {user?.role === 'super_admin' && selectedDraft.status === 'pending_review' && (
                  <div className="border-t border-gray-100 pt-5 space-y-4">
                    <div className="flex items-center space-x-1.5 text-xs font-black text-gray-900">
                      <ShieldAlert className="h-4.5 w-4.5 text-slate-800" />
                      <span>Administrative Action Board</span>
                    </div>

                    {isRejecting ? (
                      <div className="space-y-3 bg-rose-50 border border-rose-100 rounded-2xl p-4 text-left">
                        <label className="text-[11px] font-bold text-rose-800 uppercase block">Provide Rejection Reason *</label>
                        <textarea
                          rows={2}
                          required
                          placeholder="Please document what changes are needed before this can be approved..."
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          className="w-full p-2.5 border border-rose-200 rounded-lg text-xs bg-white focus:outline-none focus:border-rose-500 leading-normal"
                        ></textarea>
                        <div className="flex space-x-2 justify-end">
                          <button
                            type="button"
                            onClick={() => setIsRejecting(false)}
                            className="px-3.5 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold rounded-lg cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleActionDraft('rejected')}
                            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg cursor-pointer flex items-center space-x-1"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Reject & Send Review</span>
                          </button>
                        </div>
                      </div>
                    ) : isScheduling ? (
                      <div className="space-y-3 bg-blue-50 border border-blue-100 rounded-2xl p-4 text-left">
                        <label className="text-[11px] font-bold text-blue-800 uppercase block">Select Launch Date & Time *</label>
                        <input
                          type="datetime-local"
                          required
                          value={scheduledPublish}
                          onChange={(e) => setScheduledPublish(e.target.value)}
                          className="px-3 py-2 border border-blue-200 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-500 font-mono"
                        />
                        <div className="flex space-x-2 justify-end">
                          <button
                            type="button"
                            onClick={() => setIsScheduling(false)}
                            className="px-3.5 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold rounded-lg cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleActionDraft('approved')}
                            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg cursor-pointer flex items-center space-x-1"
                          >
                            <Clock className="h-3.5 w-3.5" />
                            <span>Schedule & Approve</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                        <button
                          type="button"
                          onClick={() => handleActionDraft('published')}
                          className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center justify-center space-x-1.5 transition"
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span>Publish Immediately</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsScheduling(true)}
                          className="py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center justify-center space-x-1.5 transition"
                        >
                          <Calendar className="h-4 w-4" />
                          <span>Schedule Publishing</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsRejecting(true)}
                          className="py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center justify-center space-x-1.5 transition"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Reject Proposal</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white border border-gray-100 rounded-3xl p-16 text-center text-gray-400 text-xs sm:text-sm shadow-3xs flex flex-col items-center justify-center space-y-3">
                <ShieldAlert className="h-8 w-8 text-slate-300" />
                <span>Select a pending review card on the left panel to compare version structures.</span>
              </div>
            )}
          </div>

        </div>
      ) : (
        /* DATABASE VERSION HISTORY TAB (SUPER ADMIN EXCLUSIVE) */
        <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-3xs space-y-6 text-left">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="font-extrabold text-gray-900 text-sm sm:text-base flex items-center space-x-2">
              <span>📋</span>
              <span>Dynamic Revision History Ledger</span>
            </h3>
            <p className="text-[11px] text-gray-400 mt-1">
              Select any past system version of counseling plans, PDF products, or website parameters to restore previous databases instantly.
            </p>
          </div>

          {versions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-slate-900 text-slate-200 uppercase font-mono tracking-wider text-[9px]">
                    <th className="px-4 py-3 text-center">Version</th>
                    <th className="px-4 py-3">Database Module</th>
                    <th className="px-4 py-3">Changed By</th>
                    <th className="px-4 py-3">Approved & Published By</th>
                    <th className="px-4 py-3">Reason / Description</th>
                    <th className="px-4 py-3 text-right">Timestamp</th>
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {versions.map((ver) => (
                    <tr key={ver.id} className="hover:bg-slate-50 transition">
                      {/* Version identifier */}
                      <td className="px-4 py-4 text-center font-black text-slate-900 font-mono text-[10.5px]">
                        v{ver.version_number}
                      </td>

                      {/* Module type */}
                      <td className="px-4 py-4 font-mono uppercase font-black text-[9.5px] text-blue-700">
                        {ver.module.replace(/_/g, ' ')}
                      </td>

                      {/* Editor creator */}
                      <td className="px-4 py-4 font-semibold text-gray-700">
                        {ver.changed_by_name}
                      </td>

                      {/* Super Admin reviewer */}
                      <td className="px-4 py-4 font-semibold text-gray-500">
                        {ver.approved_by_name || 'System Auto'}
                      </td>

                      {/* Description / comment */}
                      <td className="px-4 py-4 text-gray-400 font-medium max-w-xs truncate" title={ver.reason}>
                        {ver.reason}
                      </td>

                      {/* Created date */}
                      <td className="px-4 py-4 text-right text-gray-400 font-semibold font-mono text-[10px]">
                        {new Date(ver.created_at).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>

                      {/* Restore triggers */}
                      <td className="px-4 py-4 text-center">
                        <button
                          onClick={() => handleRestoreVersion(ver)}
                          className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-[10px] rounded-lg cursor-pointer transition shadow-3xs flex items-center space-x-1 mx-auto"
                        >
                          <CornerDownLeft className="h-3 w-3" />
                          <span>Restore v{ver.version_number}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-gray-400 text-xs">
              No version ledger records logged under this database session.
            </div>
          )}
        </div>
      )}

    </div>
  );
};
