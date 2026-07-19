import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, ArrowUp, ArrowDown, ShieldCheck, Edit } from 'lucide-react';
import { dbService } from '../../../services/db';
import { ContactPageSettings, ContactCard, ContactFormSettings } from '../../../types';

interface ContactUsCMSProps {
  user: any;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export const ContactUsCMS: React.FC<ContactUsCMSProps> = ({ user, onSuccess, onError }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Core CMS state copies
  const [contactPage, setContactPage] = useState<ContactPageSettings | null>(null);
  const [contactCards, setContactCards] = useState<ContactCard[]>([]);
  const [formSettings, setFormSettings] = useState<ContactFormSettings | null>(null);

  // Local state form copies
  const [pageForm, setPageForm] = useState<ContactPageSettings | null>(null);
  const [formConfigForm, setFormConfigForm] = useState<ContactFormSettings | null>(null);

  // For Adding Card Modal/Form
  const [newContactCard, setNewContactCard] = useState({ title: '', description: '', link: '', icon: 'Phone', enabled: true });

  // For Editing Card
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editingCard, setEditingCard] = useState<ContactCard | null>(null);

  const loadContactData = async () => {
    try {
      const [page, cards, formConfig] = await Promise.all([
        dbService.getContactPage(),
        dbService.getContactCards(),
        dbService.getContactFormSettings()
      ]);
      setContactPage(page);
      setPageForm(page);
      setContactCards(cards);
      setFormSettings(formConfig);
      setFormConfigForm(formConfig);
    } catch (err) {
      onError('Failed to load Contact Us CMS settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContactData();
  }, []);

  const handlePageInputChange = (field: keyof ContactPageSettings, value: any) => {
    if (!pageForm) return;
    setPageForm({ ...pageForm, [field]: value });
  };

  const handleSeoChange = (field: string, value: any) => {
    if (!pageForm) return;
    setPageForm({
      ...pageForm,
      seo: {
        ...pageForm.seo,
        [field]: value
      }
    });
  };

  const handleFormSettingsToggle = (field: keyof ContactFormSettings) => {
    if (!formConfigForm) return;
    setFormConfigForm({ ...formConfigForm, [field]: !formConfigForm[field] as any });
  };

  const handleFormSettingsTextChange = (field: keyof ContactFormSettings, value: string) => {
    if (!formConfigForm) return;
    setFormConfigForm({ ...formConfigForm, [field]: value as any });
  };

  // Contact Support Cards Actions
  const handleAddCard = () => {
    if (!newContactCard.title || !newContactCard.link) {
      alert('Please enter Title and Link');
      return;
    }
    const card: ContactCard = {
      id: 'cc-' + Date.now(),
      title: newContactCard.title,
      description: newContactCard.description,
      link: newContactCard.link,
      icon: newContactCard.icon,
      display_order: contactCards.length + 1,
      enabled: newContactCard.enabled
    };
    setContactCards([...contactCards, card]);
    setNewContactCard({ title: '', description: '', link: '', icon: 'Phone', enabled: true });
  };

  const handleDeleteCard = (id: string) => {
    const updated = contactCards.filter(c => c.id !== id).map((c, idx) => ({ ...c, display_order: idx + 1 }));
    setContactCards(updated);
  };

  const handleMoveCard = (index: number, direction: 'up' | 'down') => {
    const updated = [...contactCards];
    if (direction === 'up' && index > 0) {
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
    } else if (direction === 'down' && index < updated.length - 1) {
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
    }
    updated.forEach((c, idx) => { c.display_order = idx + 1; });
    setContactCards(updated);
  };

  const handleStartEdit = (card: ContactCard) => {
    setEditingCardId(card.id);
    setEditingCard({ ...card });
  };

  const handleCancelEdit = () => {
    setEditingCardId(null);
    setEditingCard(null);
  };

  const handleSaveEditCard = () => {
    if (!editingCard) return;
    if (!editingCard.title || !editingCard.link) {
      alert('Please enter Title and Link');
      return;
    }
    const updated = contactCards.map(c => c.id === editingCard.id ? editingCard : c);
    setContactCards(updated);
    setEditingCardId(null);
    setEditingCard(null);
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageForm || !formConfigForm) return;

    setSaving(true);
    try {
      // 1. Propose or Apply Page Configs
      const resPage = await dbService.proposeOrApplyUpdate(
        'contact_details',
        'Update Contact Us coordinates and office timing details',
        contactPage,
        pageForm,
        user,
        () => dbService.updateContactPage(pageForm)
      );

      // 2. Propose or Apply Form settings
      const resForm = await dbService.proposeOrApplyUpdate(
        'contact_details',
        'Modify Enquiry Form validations and custom layout texts',
        formSettings,
        formConfigForm,
        user,
        () => dbService.updateContactFormSettings(formConfigForm)
      );

      // 3. Propose or Apply Contact desk cards
      const resCards = await dbService.proposeOrApplyUpdate(
        'contact_details',
        'Reorder / Modify Support Quick Cards',
        contactCards,
        contactCards,
        user,
        () => dbService.updateContactCards(contactCards)
      );

      if (
        resPage.status === 'pending_approval' ||
        resForm.status === 'pending_approval' ||
        resCards.status === 'pending_approval'
      ) {
        onSuccess('Your edits have been filed as Draft review proposals for Super Admin approval!');
      } else {
        onSuccess('Contact Us parameters and dynamic form rules successfully updated!');
      }
      loadContactData();
    } catch (err: any) {
      onError(err.message || 'Error updating settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !pageForm || !formConfigForm) {
    return <div className="py-12 text-center text-slate-500 font-bold font-sans">Syncing Contact Us CMS settings...</div>;
  }

  return (
    <form onSubmit={handleSaveContact} className="space-y-8 text-left">
      
      {/* SECTION 1: HERO */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">1. Hero Section Content</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Customize page titles, descriptions, and backgrounds.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hero Title</label>
            <input 
              type="text" 
              required
              value={pageForm.hero_title}
              onChange={(e) => handlePageInputChange('hero_title', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hero Subtitle</label>
            <input 
              type="text" 
              required
              value={pageForm.hero_subtitle}
              onChange={(e) => handlePageInputChange('hero_subtitle', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hero Background Image URL</label>
            <input 
              type="text" 
              required
              value={pageForm.hero_bg_image}
              onChange={(e) => handlePageInputChange('hero_bg_image', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-mono"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hero Description</label>
            <textarea 
              rows={2}
              required
              value={pageForm.hero_description}
              onChange={(e) => handlePageInputChange('hero_description', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 resize-none leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: COORDINATOR DIRECT DESK */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">2. Direct Coordinator Coordinates</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Control displayed support hotlines, consultation addresses, and response hours.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Desk Name / Label</label>
            <input 
              type="text" 
              required
              value={pageForm.coordinator_name}
              onChange={(e) => handlePageInputChange('coordinator_name', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hotline Number</label>
            <input 
              type="text" 
              required
              value={pageForm.coordinator_phone}
              onChange={(e) => handlePageInputChange('coordinator_phone', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Desk Support Email</label>
            <input 
              type="email" 
              required
              value={pageForm.coordinator_email}
              onChange={(e) => handlePageInputChange('coordinator_email', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Office Response Window / Hours</label>
            <input 
              type="text" 
              required
              value={pageForm.office_timing}
              onChange={(e) => handlePageInputChange('office_timing', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Consultation Hub Name</label>
            <input 
              type="text" 
              required
              value={pageForm.consultation_hub}
              onChange={(e) => handlePageInputChange('consultation_hub', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Physical Office Address</label>
            <input 
              type="text" 
              required
              value={pageForm.office_address}
              onChange={(e) => handlePageInputChange('office_address', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </div>

      {/* SECTION 3: QUICK CONTACT CARDS */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">3. Support Desk Quick Cards</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Control shortcut channels redirecting to specific coordinators, documents, or FAQ lists.</p>
        </div>

        {/* Existing support cards */}
        <div className="space-y-3">
          {contactCards.map((card, idx) => {
            const isEditing = editingCardId === card.id;
            return (
              <div key={card.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                {isEditing && editingCard ? (
                  <div className="space-y-3 text-left">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">Card Title</label>
                        <input 
                          type="text" 
                          value={editingCard.title}
                          onChange={(e) => setEditingCard({ ...editingCard, title: e.target.value })}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">Lucide Icon Name</label>
                        <input 
                          type="text" 
                          value={editingCard.icon}
                          onChange={(e) => setEditingCard({ ...editingCard, icon: e.target.value })}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none font-mono"
                        />
                      </div>
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">Redirection Link / URL</label>
                        <input 
                          type="text" 
                          value={editingCard.link}
                          onChange={(e) => setEditingCard({ ...editingCard, link: e.target.value })}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none font-mono"
                        />
                      </div>
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">Short Description</label>
                        <input 
                          type="text" 
                          value={editingCard.description}
                          onChange={(e) => setEditingCard({ ...editingCard, description: e.target.value })}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2 pt-1">
                      <button 
                        type="button" 
                        onClick={handleCancelEdit}
                        className="px-3 py-1.5 text-[11px] font-bold bg-slate-200 hover:bg-slate-300 rounded-lg text-slate-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button 
                        type="button" 
                        onClick={handleSaveEditCard}
                        className="px-3 py-1.5 text-[11px] font-bold bg-blue-600 hover:bg-blue-700 rounded-lg text-white cursor-pointer"
                      >
                        Apply Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-[9px] font-mono font-bold bg-slate-200 px-2 py-0.5 rounded text-slate-700">Order: {card.display_order}</span>
                        <span className="text-xs font-extrabold text-slate-900">{card.title}</span>
                        <span className="text-[9px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">{card.icon}</span>
                      </div>
                      <p className="text-xs text-slate-500 leading-normal">{card.description}</p>
                      <p className="text-[10px] text-blue-600 font-mono underline truncate max-w-sm">{card.link}</p>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0 pl-4">
                      <button 
                        type="button"
                        onClick={() => handleStartEdit(card)}
                        className="p-1 border border-slate-200 bg-white text-slate-600 rounded hover:bg-slate-100 cursor-pointer"
                        title="Edit Card"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        type="button" 
                        disabled={idx === 0}
                        onClick={() => handleMoveCard(idx, 'up')}
                        className="p-1 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40 cursor-pointer text-slate-600"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        type="button" 
                        disabled={idx === contactCards.length - 1}
                        onClick={() => handleMoveCard(idx, 'down')}
                        className="p-1 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40 cursor-pointer text-slate-600"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        type="button" 
                        onClick={() => handleDeleteCard(card.id)}
                        className="p-1 border border-red-100 bg-red-50 text-red-600 rounded hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add shortcut card form */}
        <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl p-4 space-y-4">
          <p className="text-xs font-bold text-slate-800">➕ Add New Support Shortcut Card</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-500 uppercase">Card Title</label>
              <input 
                type="text" 
                placeholder="e.g. Master Verification Guide"
                value={newContactCard.title}
                onChange={(e) => setNewContactCard({ ...newContactCard, title: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-500 uppercase">Lucide Icon Name</label>
              <input 
                type="text" 
                placeholder="Phone / Mail / MapPin / ShieldCheck / FileText"
                value={newContactCard.icon}
                onChange={(e) => setNewContactCard({ ...newContactCard, icon: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none font-mono"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[9px] font-bold text-slate-500 uppercase">Redirection Link / URL</label>
              <input 
                type="text" 
                placeholder="https://wa.me/918722197924 or standard path /about"
                value={newContactCard.link}
                onChange={(e) => setNewContactCard({ ...newContactCard, link: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none font-mono"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[9px] font-bold text-slate-500 uppercase">Short Description</label>
              <input 
                type="text" 
                placeholder="Brief label for details..."
                value={newContactCard.description}
                onChange={(e) => setNewContactCard({ ...newContactCard, description: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2 text-right">
              <button
                type="button"
                onClick={handleAddCard}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                Add Shortcut Card
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: ENQUIRY FORM VALIDATION BUILDER */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">4. Enquiry Form Field Validations Builder</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Toggle field visibility, labels, custom placeholders, required states, and privacy consent.</p>
        </div>

        <div className="space-y-6">
          {/* Form field configurations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Full Name Field Config */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                <span className="text-xs font-extrabold text-slate-950">Field: Student Full Name</span>
                <div className="flex space-x-2">
                  <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1">
                    <input 
                      type="checkbox" 
                      checked={formConfigForm.name_enabled} 
                      onChange={() => handleFormSettingsToggle('name_enabled')} 
                    /> Enabled
                  </label>
                  <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1">
                    <input 
                      type="checkbox" 
                      checked={formConfigForm.name_required} 
                      onChange={() => handleFormSettingsToggle('name_required')} 
                    /> Required
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <input 
                  type="text" 
                  value={formConfigForm.name_label} 
                  onChange={(e) => handleFormSettingsTextChange('name_label', e.target.value)}
                  placeholder="Label text" 
                  className="px-2 py-1 bg-white border border-slate-200 rounded text-[11px]" 
                />
                <input 
                  type="text" 
                  value={formConfigForm.name_placeholder} 
                  onChange={(e) => handleFormSettingsTextChange('name_placeholder', e.target.value)}
                  placeholder="Placeholder text" 
                  className="px-2 py-1 bg-white border border-slate-200 rounded text-[11px]" 
                />
              </div>
            </div>

            {/* Phone/WhatsApp Config */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                <span className="text-xs font-extrabold text-slate-950">Field: Phone / WhatsApp</span>
                <div className="flex space-x-2">
                  <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1">
                    <input 
                      type="checkbox" 
                      checked={formConfigForm.phone_enabled} 
                      onChange={() => handleFormSettingsToggle('phone_enabled')} 
                    /> Enabled
                  </label>
                  <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1">
                    <input 
                      type="checkbox" 
                      checked={formConfigForm.phone_required} 
                      onChange={() => handleFormSettingsToggle('phone_required')} 
                    /> Required
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <input 
                  type="text" 
                  value={formConfigForm.phone_label} 
                  onChange={(e) => handleFormSettingsTextChange('phone_label', e.target.value)}
                  placeholder="Label text" 
                  className="px-2 py-1 bg-white border border-slate-200 rounded text-[11px]" 
                />
                <input 
                  type="text" 
                  value={formConfigForm.phone_placeholder} 
                  onChange={(e) => handleFormSettingsTextChange('phone_placeholder', e.target.value)}
                  placeholder="Placeholder text" 
                  className="px-2 py-1 bg-white border border-slate-200 rounded text-[11px]" 
                />
              </div>
            </div>

            {/* Email Address Config */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                <span className="text-xs font-extrabold text-slate-950">Field: Email Address</span>
                <div className="flex space-x-2">
                  <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1">
                    <input 
                      type="checkbox" 
                      checked={formConfigForm.email_enabled} 
                      onChange={() => handleFormSettingsToggle('email_enabled')} 
                    /> Enabled
                  </label>
                  <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1">
                    <input 
                      type="checkbox" 
                      checked={formConfigForm.email_required} 
                      onChange={() => handleFormSettingsToggle('email_required')} 
                    /> Required
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <input 
                  type="text" 
                  value={formConfigForm.email_label} 
                  onChange={(e) => handleFormSettingsTextChange('email_label', e.target.value)}
                  placeholder="Label text" 
                  className="px-2 py-1 bg-white border border-slate-200 rounded text-[11px]" 
                />
                <input 
                  type="text" 
                  value={formConfigForm.email_placeholder} 
                  onChange={(e) => handleFormSettingsTextChange('email_placeholder', e.target.value)}
                  placeholder="Placeholder text" 
                  className="px-2 py-1 bg-white border border-slate-200 rounded text-[11px]" 
                />
              </div>
            </div>

            {/* Message Config */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                <span className="text-xs font-extrabold text-slate-950">Field: Enquiry Query / Message</span>
                <div className="flex space-x-2">
                  <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1">
                    <input 
                      type="checkbox" 
                      checked={formConfigForm.message_enabled} 
                      onChange={() => handleFormSettingsToggle('message_enabled')} 
                    /> Enabled
                  </label>
                  <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1">
                    <input 
                      type="checkbox" 
                      checked={formConfigForm.message_required} 
                      onChange={() => handleFormSettingsToggle('message_required')} 
                    /> Required
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <input 
                  type="text" 
                  value={formConfigForm.message_label} 
                  onChange={(e) => handleFormSettingsTextChange('message_label', e.target.value)}
                  placeholder="Label text" 
                  className="px-2 py-1 bg-white border border-slate-200 rounded text-[11px]" 
                />
                <input 
                  type="text" 
                  value={formConfigForm.message_placeholder} 
                  onChange={(e) => handleFormSettingsTextChange('message_placeholder', e.target.value)}
                  placeholder="Placeholder text" 
                  className="px-2 py-1 bg-white border border-slate-200 rounded text-[11px]" 
                />
              </div>
            </div>
          </div>

          {/* Success, Failure, and Button texts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Submit Button Text</label>
              <input 
                type="text" 
                required
                value={formConfigForm.submit_button_text}
                onChange={(e) => handleFormSettingsTextChange('submit_button_text', e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Success Callback Message</label>
              <input 
                type="text" 
                required
                value={formConfigForm.success_message}
                onChange={(e) => handleFormSettingsTextChange('success_message', e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Data Consent / Privacy Disclaimer</label>
              <textarea 
                rows={2}
                required
                value={formConfigForm.privacy_consent_label}
                onChange={(e) => handleFormSettingsTextChange('privacy_consent_label', e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none resize-none"
              />
              <div className="flex items-center space-x-2 pt-1">
                <input 
                  type="checkbox" 
                  id="privacy_consent_enabled"
                  checked={formConfigForm.privacy_consent_enabled}
                  onChange={() => handleFormSettingsToggle('privacy_consent_enabled')}
                  className="h-4 w-4 border-slate-300 rounded text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="privacy_consent_enabled" className="text-[11px] font-bold text-slate-700">Display Privacy Disclaimer block</label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 5: CTA CALLOUT BANNER */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">5. Support Callout CTA Banner</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Configure full call-to-actions shown on Contact footers.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CTA Heading</label>
            <input 
              type="text" 
              required
              value={pageForm.cta_heading}
              onChange={(e) => handlePageInputChange('cta_heading', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CTA Description</label>
            <textarea 
              rows={2}
              required
              value={pageForm.cta_description}
              onChange={(e) => handlePageInputChange('cta_description', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none resize-none leading-relaxed"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CTA Background Image URL</label>
            <input 
              type="text" 
              required
              value={pageForm.cta_bg_image}
              onChange={(e) => handlePageInputChange('cta_bg_image', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none font-mono"
            />
          </div>

          <div className="flex items-center space-x-3">
            <input 
              type="checkbox" 
              id="cta_enquiry_enabled"
              checked={pageForm.cta_enquiry_enabled}
              onChange={(e) => handlePageInputChange('cta_enquiry_enabled', e.target.checked)}
              className="h-4.5 w-4.5 border-slate-300 rounded text-blue-600"
            />
            <label htmlFor="cta_enquiry_enabled" className="text-xs font-bold text-slate-800 cursor-pointer">
              Enable Counseling Booking redirect button
            </label>
          </div>

          <div className="flex items-center space-x-3">
            <input 
              type="checkbox" 
              id="cta_whatsapp_enabled"
              checked={pageForm.cta_whatsapp_enabled}
              onChange={(e) => handlePageInputChange('cta_whatsapp_enabled', e.target.checked)}
              className="h-4.5 w-4.5 border-slate-300 rounded text-blue-600"
            />
            <label htmlFor="cta_whatsapp_enabled" className="text-xs font-bold text-slate-800 cursor-pointer">
              Enable Instant WhatsApp redirect button
            </label>
          </div>
        </div>
      </div>

      {/* SECTION 6: PAGE SEO */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">6. Contact Page Search SEO</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Define metadata and index targets of this page.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">SEO Title Tag</label>
            <input 
              type="text" 
              required
              value={pageForm.seo?.seo_title || ''}
              onChange={(e) => handleSeoChange('seo_title', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">SEO Keywords</label>
            <input 
              type="text" 
              required
              value={pageForm.seo?.keywords || ''}
              onChange={(e) => handleSeoChange('keywords', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">SEO Meta Description</label>
            <textarea 
              rows={2}
              required
              value={pageForm.seo?.meta_description || ''}
              onChange={(e) => handleSeoChange('meta_description', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none resize-none"
            />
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
        <span>{saving ? 'Registering Proposed Edits...' : 'Publish / Propose Contact Us Updates'}</span>
      </button>

    </form>
  );
};
