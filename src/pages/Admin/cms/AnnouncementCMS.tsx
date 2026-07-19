import React, { useState, useEffect } from 'react';
import { Save, Volume2, Plus, Trash2, Edit2, ArrowUp, ArrowDown } from 'lucide-react';
import { dbService } from '../../../services/db';
import { AnnouncementSettings } from '../../../types';

interface AnnouncementCMSProps {
  user: any;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export const AnnouncementCMS: React.FC<AnnouncementCMSProps> = ({ user, onSuccess, onError }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // States
  const [announcementSettings, setAnnouncementSettings] = useState<AnnouncementSettings | null>(null);
  const [annForm, setAnnForm] = useState<AnnouncementSettings | null>(null);

  // List of messages
  const [messagesList, setMessagesList] = useState<string[]>([]);
  const [newMsg, setNewMsg] = useState('');
  const [editingMsgIndex, setEditingMsgIndex] = useState<number | null>(null);
  const [editingMsgText, setEditingMsgText] = useState('');

  const loadAnnouncementData = async () => {
    try {
      const data = await dbService.getAnnouncementSettings();
      setAnnouncementSettings(data);
      setAnnForm(data);
      
      if (data.messages && data.messages.length > 0) {
        setMessagesList(data.messages);
      } else if (data.message) {
        setMessagesList([data.message]);
      } else {
        setMessagesList([]);
      }
    } catch (err) {
      onError('Failed to load Announcement ticker configurations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncementData();
  }, []);

  const handleInputChange = (field: keyof AnnouncementSettings, value: any) => {
    if (!annForm) return;
    if (field === 'message') {
      setMessagesList([value]);
      setAnnForm({ ...annForm, message: value, messages: [value] });
    } else {
      setAnnForm({ ...annForm, [field]: value });
    }
  };

  const handleAddMsg = () => {
    if (!newMsg.trim()) return;
    const updated = [...messagesList, newMsg.trim()];
    setMessagesList(updated);
    setNewMsg('');
    if (annForm) {
      setAnnForm({ 
        ...annForm, 
        messages: updated,
        message: updated.join('   ★   ') 
      });
    }
  };

  const handleDeleteMsg = (index: number) => {
    const updated = messagesList.filter((_, idx) => idx !== index);
    setMessagesList(updated);
    if (annForm) {
      setAnnForm({ 
        ...annForm, 
        messages: updated,
        message: updated.join('   ★   ') 
      });
    }
  };

  const handleStartEditMsg = (index: number) => {
    setEditingMsgIndex(index);
    setEditingMsgText(messagesList[index]);
  };

  const handleSaveEditMsg = (index: number) => {
    if (!editingMsgText.trim()) return;
    const updated = [...messagesList];
    updated[index] = editingMsgText.trim();
    setMessagesList(updated);
    setEditingMsgIndex(null);
    setEditingMsgText('');
    if (annForm) {
      setAnnForm({ 
        ...annForm, 
        messages: updated,
        message: updated.join('   ★   ') 
      });
    }
  };

  const handleMoveMsg = (index: number, direction: 'up' | 'down') => {
    const updated = [...messagesList];
    if (direction === 'up' && index > 0) {
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
    } else if (direction === 'down' && index < updated.length - 1) {
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
    }
    setMessagesList(updated);
    if (annForm) {
      setAnnForm({ 
        ...annForm, 
        messages: updated,
        message: updated.join('   ★   ') 
      });
    }
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annForm) return;

    setSaving(true);
    try {
      const res = await dbService.proposeOrApplyUpdate(
        'announcements',
        `Update Ticker Alert Bar message: "${annForm.message}"`,
        announcementSettings,
        annForm,
        user,
        () => dbService.updateAnnouncementSettings(annForm)
      );

      if (res.status === 'pending_approval') {
        onSuccess('Your edits have been filed as Draft review proposals for Super Admin approval!');
      } else {
        onSuccess('Ticker alert bar configuration successfully saved on live database caches!');
      }
      loadAnnouncementData();
    } catch (err: any) {
      onError(err.message || 'Error saving ticker bar configurations.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !annForm) {
    return <div className="py-12 text-center text-slate-500 font-bold font-sans">Syncing Announcement CMS...</div>;
  }

  return (
    <form onSubmit={handleSaveAnnouncement} className="space-y-6 text-left">
      
      {/* HEADER SECTION */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Volume2 className="h-5 w-5 text-blue-700 shrink-0" />
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">Marquee Announcement Ticker</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Edit scrolling messages, priority levels, colors, and specific calendar visibility windows.</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <input 
              type="checkbox" 
              id="ann_enabled"
              checked={annForm.enabled}
              onChange={(e) => handleInputChange('enabled', e.target.checked)}
              className="h-4.5 w-4.5 border-slate-300 rounded text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="ann_enabled" className="text-xs font-bold text-slate-700">Display Live Ticker Bar</label>
          </div>
        </div>

        <div className="space-y-4">
          {/* Messages List and Input */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Manage Scrolling Messages (Add One or More)</label>
            
            {/* List of current messages */}
            {messagesList.length > 0 && (
              <div className="space-y-2 border border-slate-100 rounded-xl p-3 bg-slate-50/50">
                {messagesList.map((msg, idx) => {
                  const isEditing = editingMsgIndex === idx;
                  return (
                    <div key={idx} className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-lg text-xs gap-3">
                      {isEditing ? (
                        <div className="flex-1 flex gap-2">
                          <input 
                            type="text"
                            value={editingMsgText}
                            onChange={(e) => setEditingMsgText(e.target.value)}
                            className="flex-1 px-2.5 py-1 border border-slate-200 rounded text-xs focus:outline-none"
                          />
                          <button 
                            type="button"
                            onClick={() => handleSaveEditMsg(idx)}
                            className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold text-[10px] cursor-pointer"
                          >
                            Apply
                          </button>
                          <button 
                            type="button"
                            onClick={() => setEditingMsgIndex(null)}
                            className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded font-bold text-[10px] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="font-medium text-slate-800 flex-1 break-words">{msg}</span>
                          <div className="flex items-center space-x-1 shrink-0">
                            <button 
                              type="button"
                              onClick={() => handleStartEditMsg(idx)}
                              className="p-1 border border-slate-200 hover:bg-slate-100 rounded text-slate-600 cursor-pointer"
                              title="Edit"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveMsg(idx, 'up')}
                              className="p-1 border border-slate-200 hover:bg-slate-100 rounded disabled:opacity-30 text-slate-600 cursor-pointer"
                              title="Move Up"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              type="button"
                              disabled={idx === messagesList.length - 1}
                              onClick={() => handleMoveMsg(idx, 'down')}
                              className="p-1 border border-slate-200 hover:bg-slate-100 rounded disabled:opacity-30 text-slate-600 cursor-pointer"
                              title="Move Down"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              type="button"
                              onClick={() => handleDeleteMsg(idx)}
                              className="p-1 border border-red-100 bg-red-50 text-red-600 hover:bg-red-100 rounded cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Input to add a new message */}
            <div className="flex gap-2">
              <input 
                type="text" 
                value={newMsg}
                onChange={(e) => setNewMsg(e.target.value)}
                placeholder="Type a new scrolling alert message..."
                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddMsg(); } }}
              />
              <button
                type="button"
                onClick={handleAddMsg}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Message</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Background color */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ticker Background Color (HEX)</label>
              <div className="flex space-x-2">
                <input 
                  type="color" 
                  value={annForm.bg_color || '#1e293b'}
                  onChange={(e) => handleInputChange('bg_color', e.target.value)}
                  className="h-8 w-12 border border-slate-200 rounded cursor-pointer shrink-0"
                />
                <input 
                  type="text" 
                  required
                  value={annForm.bg_color || ''}
                  onChange={(e) => handleInputChange('bg_color', e.target.value)}
                  className="w-full px-3 py-1 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* Link/Text color */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ticker Text Color (HEX)</label>
              <div className="flex space-x-2">
                <input 
                  type="color" 
                  value={annForm.text_color || '#ffffff'}
                  onChange={(e) => handleInputChange('text_color', e.target.value)}
                  className="h-8 w-12 border border-slate-200 rounded cursor-pointer shrink-0"
                />
                <input 
                  type="text" 
                  required
                  value={annForm.text_color || ''}
                  onChange={(e) => handleInputChange('text_color', e.target.value)}
                  className="w-full px-3 py-1 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* Speed slider */}
            <div className="space-y-1 md:col-span-2 max-w-sm">
              <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <span>Ticker Scrolling Velocity</span>
                <span className="text-blue-700 font-bold">{annForm.speed} seconds (Loop duration)</span>
              </div>
              <input 
                type="range"
                min={5}
                max={40}
                value={annForm.speed}
                onChange={(e) => handleInputChange('speed', Number(e.target.value))}
                className="w-full accent-blue-700 cursor-pointer"
              />
              <p className="text-[9px] text-slate-400 font-semibold">Lower duration translates into high scrolling velocity, higher values yield comfortably slow reads.</p>
            </div>

            {/* Start Date */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Show Ticker Start Date</label>
              <input 
                type="date"
                value={annForm.start_date || ''}
                onChange={(e) => handleInputChange('start_date', e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
              />
            </div>

            {/* End Date */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Show Ticker End Date</label>
              <input 
                type="date"
                value={annForm.end_date || ''}
                onChange={(e) => handleInputChange('end_date', e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
              />
            </div>

            {/* Priority level */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Alert Priority Tag</label>
              <select 
                value={annForm.priority}
                onChange={(e) => handleInputChange('priority', e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none font-bold"
              >
                <option value="low">Low Priority (Blue Tag)</option>
                <option value="medium">Medium Priority (Amber Tag)</option>
                <option value="high">High Priority / Urgent (Rose Pulsating Tag)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <button
        type="submit"
        disabled={saving}
        className="w-full flex items-center justify-center space-x-2 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-full text-xs sm:text-sm shadow-md transition duration-200 cursor-pointer disabled:opacity-50"
      >
        <Save className="h-4.5 w-4.5" />
        <span>{saving ? 'Registering Proposed Edits...' : 'Publish / Propose Announcement Updates'}</span>
      </button>

    </form>
  );
};
