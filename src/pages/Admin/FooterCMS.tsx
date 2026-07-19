import React, { useState, useEffect } from 'react';
import { 
  Save, Eye, Plus, Trash2, ArrowUp, ArrowDown, Layout, Palette, 
  Info, Compass, Shield, Phone, Share2, Type, ToggleLeft, ToggleRight
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { dbService } from '../../services/db';
import { FooterSettings, FooterLink, FooterPolicyLink, FooterSocialLink, FooterBottomTag } from '../../types';
import { Footer } from '../../components/layout/Footer';

export const FooterCMS: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Active tab inside Footer CMS
  const [activeSubTab, setActiveSubTab] = useState<'branding' | 'cta' | 'links' | 'support' | 'design' | 'visibility'>('branding');

  // Original configuration for tracking changes/drafts
  const [originalFooter, setOriginalFooter] = useState<FooterSettings | null>(null);

  // Core CMS state copies
  const [company, setCompany] = useState<any>({ name: '', tagline: '', logo: '', description: '', short_description: '', brand_color: '', logo_size: 'md' });
  const [cta, setCta] = useState<any>({ enabled: true, heading: '', description: '', background_color: '', primary_button_text: '', primary_button_url: '', secondary_button_text: '', secondary_button_url: '' });
  const [links, setLinks] = useState<FooterLink[]>([]);
  const [policyLinks, setPolicyLinks] = useState<FooterPolicyLink[]>([]);
  const [support, setSupport] = useState<any>({ phone_enabled: true, phone_number: '', whatsapp_enabled: true, whatsapp_number: '', email_enabled: true, support_email: '', address_enabled: true, office_address: '', hub_enabled: true, consultation_hub: '', hours_enabled: true, working_hours: '' });
  const [socialLinks, setSocialLinks] = useState<FooterSocialLink[]>([]);
  const [bottomTags, setBottomTags] = useState<FooterBottomTag[]>([]);
  const [design, setDesign] = useState<any>({ color_bg: '', color_headings: '', color_links: '', color_description: '', color_hover: '', color_borders: '', color_divider: '', font_heading_size: 'sm', font_text_size: 'xs', font_weight: 'semibold', letter_spacing: 'wider', line_height: 'relaxed', spacing_top_padding: 'pt-12', spacing_bottom_padding: 'pb-10', spacing_column_gap: 'gap-8', spacing_section_gap: 'space-y-10' });
  const [visibility, setVisibility] = useState<any>({ enable_cta: true, enable_company: true, enable_counselling_hub: true, enable_policy: true, enable_support: true, enable_social: true, enable_copyright: true, enable_bottom_tags: true });
  const [copyright, setCopyright] = useState('');

  // Local Form state for adding links/tags/socials
  const [newLink, setNewLink] = useState({ title: '', url: '' });
  const [newPolicyLink, setNewPolicyLink] = useState({ title: '', url: '' });
  const [newSocial, setNewSocial] = useState({ platform: '', url: '', icon: 'Globe' });
  const [newTag, setNewTag] = useState('');

  const loadFooterData = async () => {
    try {
      const data = await dbService.getFooterAllSettings();
      setOriginalFooter(data);

      setCompany(data.company);
      setCta(data.cta);
      setLinks(data.links);
      setPolicyLinks(data.policy_links);
      setSupport(data.support);
      setSocialLinks(data.social_links);
      setBottomTags(data.bottom_tags);
      setDesign(data.design);
      setVisibility(data.visibility);
      setCopyright(data.copyright);
    } catch (err) {
      setError('Failed to load Footer settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFooterData();
  }, []);

  // Assemble full temporary FooterSettings state for real-time live preview
  const currentFooterSettings: FooterSettings = {
    company,
    cta,
    links,
    policy_links: policyLinks,
    support,
    social_links: socialLinks,
    bottom_tags: bottomTags,
    design,
    visibility,
    copyright
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    setSuccess('');
    setError('');

    try {
      const res = await dbService.proposeOrApplyUpdate(
        'website_settings',
        'Update Dynamic Footer Settings, Links & Themes',
        originalFooter,
        currentFooterSettings,
        user,
        () => dbService.updateFooterAllSettings(currentFooterSettings)
      );

      if (res.status === 'pending_approval') {
        setSuccess('Your footer edits have been filed as Draft review proposals for Super Admin approval!');
      } else {
        setSuccess('Website dynamic footer settings successfully updated and published!');
      }
      setTimeout(() => setSuccess(''), 6000);
      loadFooterData();
    } catch (err: any) {
      setError(err.message || 'Error saving footer settings.');
    } finally {
      setSaving(false);
    }
  };

  // List Management Helpers
  const handleAddLink = () => {
    if (!newLink.title || !newLink.url) return;
    const added: FooterLink = {
      id: 'fl-' + Date.now(),
      title: newLink.title,
      url: newLink.url,
      display_order: links.length + 1,
      enabled: true
    };
    setLinks([...links, added]);
    setNewLink({ title: '', url: '' });
  };

  const handleRemoveLink = (id: string) => {
    const updated = links.filter(l => l.id !== id).map((l, idx) => ({ ...l, display_order: idx + 1 }));
    setLinks(updated);
  };

  const handleMoveLink = (idx: number, dir: 'up' | 'down') => {
    const updated = [...links];
    if (dir === 'up' && idx > 0) {
      const tmp = updated[idx];
      updated[idx] = updated[idx - 1];
      updated[idx - 1] = tmp;
    } else if (dir === 'down' && idx < updated.length - 1) {
      const tmp = updated[idx];
      updated[idx] = updated[idx + 1];
      updated[idx + 1] = tmp;
    }
    updated.forEach((l, i) => l.display_order = i + 1);
    setLinks(updated);
  };

  const handleAddPolicyLink = () => {
    if (!newPolicyLink.title || !newPolicyLink.url) return;
    const added: FooterPolicyLink = {
      id: 'fpl-' + Date.now(),
      title: newPolicyLink.title,
      url: newPolicyLink.url,
      display_order: policyLinks.length + 1,
      enabled: true
    };
    setPolicyLinks([...policyLinks, added]);
    setNewPolicyLink({ title: '', url: '' });
  };

  const handleRemovePolicyLink = (id: string) => {
    const updated = policyLinks.filter(l => l.id !== id).map((l, idx) => ({ ...l, display_order: idx + 1 }));
    setPolicyLinks(updated);
  };

  const handleMovePolicyLink = (idx: number, dir: 'up' | 'down') => {
    const updated = [...policyLinks];
    if (dir === 'up' && idx > 0) {
      const tmp = updated[idx];
      updated[idx] = updated[idx - 1];
      updated[idx - 1] = tmp;
    } else if (dir === 'down' && idx < updated.length - 1) {
      const tmp = updated[idx];
      updated[idx] = updated[idx + 1];
      updated[idx + 1] = tmp;
    }
    updated.forEach((l, i) => l.display_order = i + 1);
    setPolicyLinks(updated);
  };

  const handleAddSocial = () => {
    if (!newSocial.platform || !newSocial.url) return;
    const added: FooterSocialLink = {
      id: 'fs-' + Date.now(),
      platform: newSocial.platform,
      url: newSocial.url,
      icon: newSocial.icon,
      enabled: true,
      open_in_new_tab: true,
      display_order: socialLinks.length + 1
    };
    setSocialLinks([...socialLinks, added]);
    setNewSocial({ platform: '', url: '', icon: 'Globe' });
  };

  const handleRemoveSocial = (id: string) => {
    setSocialLinks(socialLinks.filter(s => s.id !== id));
  };

  const handleAddTag = () => {
    if (!newTag.trim()) return;
    const added: FooterBottomTag = {
      id: 'ftg-' + Date.now(),
      text: newTag.trim(),
      display_order: bottomTags.length + 1
    };
    setBottomTags([...bottomTags, added]);
    setNewTag('');
  };

  const handleRemoveTag = (id: string) => {
    const updated = bottomTags.filter(t => t.id !== id).map((t, idx) => ({ ...t, display_order: idx + 1 }));
    setBottomTags(updated);
  };

  if (loading) {
    return <div className="py-12 text-center text-slate-500 font-bold font-sans">Syncing Footer CMS settings...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div>
        <h1 className="text-2xl font-black font-display text-slate-900 flex items-center space-x-2">
          <span>🎯</span>
          <span>Footer Management Console</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Customize and theme your website footer with real-time feedback. Configure company tags, call-to-actions, helpful directories, and accessibility parameters.
        </p>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl p-4 text-xs font-bold shadow-3xs flex items-center justify-between">
          <span>✨ {success}</span>
          <button type="button" onClick={() => setSuccess('')} className="text-emerald-500 hover:text-emerald-800 font-extrabold ml-2 cursor-pointer">Dismiss</button>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 text-xs font-bold shadow-3xs flex items-center justify-between">
          <span>⚠️ {error}</span>
          <button type="button" onClick={() => setError('')} className="text-rose-500 hover:text-rose-800 font-extrabold ml-2 cursor-pointer">Dismiss</button>
        </div>
      )}

      {/* Main Core split pane (Editor and Preview side-by-side or stacked on mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Form Configuration Panels (col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Sub Tab Selectors */}
          <div className="flex flex-wrap gap-1 bg-slate-200/60 p-1 rounded-2xl w-full border border-slate-200">
            <button
              onClick={() => setActiveSubTab('branding')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                activeSubTab === 'branding' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Info className="h-3.5 w-3.5 text-blue-600" />
              <span>Identity</span>
            </button>

            <button
              onClick={() => setActiveSubTab('cta')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                activeSubTab === 'cta' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Layout className="h-3.5 w-3.5 text-indigo-600" />
              <span>CTA Card</span>
            </button>

            <button
              onClick={() => setActiveSubTab('links')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                activeSubTab === 'links' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Compass className="h-3.5 w-3.5 text-amber-500" />
              <span>Directories</span>
            </button>

            <button
              onClick={() => setActiveSubTab('support')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                activeSubTab === 'support' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Phone className="h-3.5 w-3.5 text-emerald-600" />
              <span>Support</span>
            </button>

            <button
              onClick={() => setActiveSubTab('design')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                activeSubTab === 'design' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Palette className="h-3.5 w-3.5 text-rose-500" />
              <span>Theme</span>
            </button>

            <button
              onClick={() => setActiveSubTab('visibility')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                activeSubTab === 'visibility' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Eye className="h-3.5 w-3.5 text-slate-600" />
              <span>Visibility</span>
            </button>
          </div>

          {/* Form wrapper */}
          <form onSubmit={handleSave} className="space-y-6">

            {/* TAB: BRANDING & GENERAL */}
            {activeSubTab === 'branding' && (
              <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">Company Identity & Profiles</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Control dynamic text labels and copyright details shown on bottom left.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Brand Name</label>
                    <input 
                      type="text" 
                      required
                      value={company.name}
                      onChange={(e) => setCompany({ ...company, name: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Brand Logo Markup / Text</label>
                    <input 
                      type="text" 
                      required
                      value={company.logo}
                      onChange={(e) => setCompany({ ...company, logo: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Brand Accent Color (Hex)</label>
                    <div className="flex gap-2">
                      <input 
                        type="color" 
                        value={company.brand_color}
                        onChange={(e) => setCompany({ ...company, brand_color: e.target.value })}
                        className="h-8 w-8 rounded border border-slate-200 cursor-pointer p-0"
                      />
                      <input 
                        type="text" 
                        required
                        value={company.brand_color}
                        onChange={(e) => setCompany({ ...company, brand_color: e.target.value })}
                        className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Logo Display Size</label>
                    <select 
                      value={company.logo_size}
                      onChange={(e) => setCompany({ ...company, logo_size: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
                    >
                      <option value="sm">Small (24px)</option>
                      <option value="md">Medium (32px)</option>
                      <option value="lg">Large (40px)</option>
                    </select>
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Footer Short Tagline</label>
                    <input 
                      type="text" 
                      required
                      value={company.tagline}
                      onChange={(e) => setCompany({ ...company, tagline: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-medium"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Detailed Description</label>
                    <textarea 
                      rows={3}
                      required
                      value={company.short_description || company.description}
                      onChange={(e) => setCompany({ ...company, short_description: e.target.value, description: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 resize-none leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2 border-t border-slate-100 pt-4">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Custom Copyright Disclaimer Text</label>
                    <input 
                      type="text" 
                      required
                      value={copyright}
                      onChange={(e) => setCopyright(e.target.value)}
                      placeholder="e.g. © 2026 RX MED VISION. Medical guidance is strictly advisory."
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                {/* Bottom Tags List Manager */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Bottom Accent SEO Tags</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Control small metadata strings shown on the bottom right margins.</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {bottomTags.map((tag) => (
                      <span 
                        key={tag.id} 
                        className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs rounded-full flex items-center gap-1 border border-slate-200"
                      >
                        <span>{tag.text}</span>
                        <button 
                          type="button" 
                          onClick={() => handleRemoveTag(tag.id)}
                          className="text-slate-400 hover:text-red-500 cursor-pointer font-bold text-[10px]"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="Add tag (e.g. ISO Certified)"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                      className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none"
                    />
                    <button 
                      type="button" 
                      onClick={handleAddTag}
                      className="px-3.5 py-1.5 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-xs font-bold cursor-pointer"
                    >
                      Add Tag
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: NEWSLETTER / CTA */}
            {activeSubTab === 'cta' && (
              <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">Newsletter / Footer CTA Card</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Control the top-banner card displayed immediately above footer columns.</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setCta({ ...cta, enabled: !cta.enabled })}
                    className="text-blue-600 transition"
                  >
                    {cta.enabled ? <ToggleRight className="h-8 w-8 text-blue-600" /> : <ToggleLeft className="h-8 w-8 text-slate-300" />}
                  </button>
                </div>

                {cta.enabled && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1 md:col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CTA Card Heading</label>
                      <input 
                        type="text" 
                        required
                        value={cta.heading}
                        onChange={(e) => setCta({ ...cta, heading: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none font-semibold"
                      />
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CTA Description Text</label>
                      <textarea 
                        rows={2}
                        required
                        value={cta.description}
                        onChange={(e) => setCta({ ...cta, description: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none resize-none leading-relaxed"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Primary Button Label</label>
                      <input 
                        type="text" 
                        value={cta.primary_button_text || ''}
                        onChange={(e) => setCta({ ...cta, primary_button_text: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Primary Button Redirection URL</label>
                      <input 
                        type="text" 
                        value={cta.primary_button_url || ''}
                        onChange={(e) => setCta({ ...cta, primary_button_url: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Secondary Button Label</label>
                      <input 
                        type="text" 
                        value={cta.secondary_button_text || ''}
                        onChange={(e) => setCta({ ...cta, secondary_button_text: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Secondary Button Redirection URL</label>
                      <input 
                        type="text" 
                        value={cta.secondary_button_url || ''}
                        onChange={(e) => setCta({ ...cta, secondary_button_url: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none font-mono"
                      />
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CTA Background Card Color (Hex)</label>
                      <div className="flex gap-2">
                        <input 
                          type="color" 
                          value={cta.background_color}
                          onChange={(e) => setCta({ ...cta, background_color: e.target.value })}
                          className="h-8 w-8 rounded border border-slate-200 cursor-pointer p-0"
                        />
                        <input 
                          type="text" 
                          required
                          value={cta.background_color}
                          onChange={(e) => setCta({ ...cta, background_color: e.target.value })}
                          className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: DIRECTORIES & NAVIGATION LINKS */}
            {activeSubTab === 'links' && (
              <div className="space-y-6">
                
                {/* Section A: Counselling Hub Links */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">Directory: Counselling Hub Directory</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Control general navigation links, guides, or bookmarks shown in Column 2.</p>
                  </div>

                  <div className="space-y-2.5">
                    {links.map((link, idx) => (
                      <div key={link.id} className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                        <div className="space-y-0.5 text-left">
                          <p className="text-xs font-bold text-slate-900">{link.title}</p>
                          <span className="text-[10px] font-mono text-blue-600 truncate max-w-xs block">{link.url}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <button 
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveLink(idx, 'up')}
                            className="p-1 border border-slate-250 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-45"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button 
                            type="button"
                            disabled={idx === links.length - 1}
                            onClick={() => handleMoveLink(idx, 'down')}
                            className="p-1 border border-slate-250 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-45"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button 
                            type="button"
                            onClick={() => handleRemoveLink(link.id)}
                            className="p-1 border border-red-100 bg-red-50 text-red-600 rounded hover:bg-red-100 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add navigation link form */}
                  <div className="bg-slate-50/40 border border-dashed border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                    <p className="text-xs font-bold text-slate-800 sm:col-span-2">➕ Add New Counselling Hub Link</p>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Link Display Title</label>
                      <input 
                        type="text" 
                        placeholder="e.g. INI CET Guide"
                        value={newLink.title}
                        onChange={(e) => setNewLink({ ...newLink, title: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Relative/Absolute URL</label>
                      <input 
                        type="text" 
                        placeholder="e.g. /paid-pdfs or /#plans"
                        value={newLink.url}
                        onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2 text-right">
                      <button 
                        type="button" 
                        onClick={handleAddLink}
                        className="px-4 py-1.5 bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold rounded-lg cursor-pointer"
                      >
                        Add Link
                      </button>
                    </div>
                  </div>
                </div>

                {/* Section B: Policies & Compliance Links */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">Directory: Compliance, Policies & Terms</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Control official regulatory terms, refunds, and privacy pathways in Column 3.</p>
                  </div>

                  <div className="space-y-2.5">
                    {policyLinks.map((link, idx) => (
                      <div key={link.id} className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                        <div className="space-y-0.5 text-left">
                          <p className="text-xs font-bold text-slate-900">{link.title}</p>
                          <span className="text-[10px] font-mono text-teal-600 truncate max-w-xs block">{link.url}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <button 
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMovePolicyLink(idx, 'up')}
                            className="p-1 border border-slate-250 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-45"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button 
                            type="button"
                            disabled={idx === policyLinks.length - 1}
                            onClick={() => handleMovePolicyLink(idx, 'down')}
                            className="p-1 border border-slate-250 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-45"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button 
                            type="button"
                            onClick={() => handleRemovePolicyLink(link.id)}
                            className="p-1 border border-red-100 bg-red-50 text-red-600 rounded hover:bg-red-100 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add policy link form */}
                  <div className="bg-slate-50/40 border border-dashed border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                    <p className="text-xs font-bold text-slate-800 sm:col-span-2">➕ Add New Compliance Policy Link</p>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Link Display Title</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Terms of Service"
                        value={newPolicyLink.title}
                        onChange={(e) => setNewPolicyLink({ ...newPolicyLink, title: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Relative/Absolute URL</label>
                      <input 
                        type="text" 
                        placeholder="e.g. /terms or /refund-policy"
                        value={newPolicyLink.url}
                        onChange={(e) => setNewPolicyLink({ ...newPolicyLink, url: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2 text-right">
                      <button 
                        type="button" 
                        onClick={handleAddPolicyLink}
                        className="px-4 py-1.5 bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold rounded-lg cursor-pointer"
                      >
                        Add Policy Link
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: DIRECT SUPPORT & COORDINATOR CONTACTS */}
            {activeSubTab === 'support' && (
              <div className="space-y-6">
                
                {/* Column 4 Support Contacts */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">Support Coordinates Directory</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Control direct call coordinates, emails, office hours and physical locations in Column 4.</p>
                  </div>

                  <div className="space-y-5">
                    {/* Phone field */}
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-left">
                      <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                        <span className="text-xs font-extrabold text-slate-950">Field: Telephone / Helpline</span>
                        <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={support.phone_enabled} 
                            onChange={() => setSupport({ ...support, phone_enabled: !support.phone_enabled })} 
                          /> Display
                        </label>
                      </div>
                      <input 
                        type="text" 
                        value={support.phone_number || ''} 
                        onChange={(e) => setSupport({ ...support, phone_number: e.target.value })}
                        placeholder="Helpline phone number" 
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" 
                      />
                    </div>

                    {/* WhatsApp Field */}
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-left">
                      <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                        <span className="text-xs font-extrabold text-slate-950">Field: WhatsApp Chat Support</span>
                        <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={support.whatsapp_enabled} 
                            onChange={() => setSupport({ ...support, whatsapp_enabled: !support.whatsapp_enabled })} 
                          /> Display
                        </label>
                      </div>
                      <input 
                        type="text" 
                        value={support.whatsapp_number || ''} 
                        onChange={(e) => setSupport({ ...support, whatsapp_number: e.target.value })}
                        placeholder="WhatsApp number (with country code e.g. 918722197924)" 
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono" 
                      />
                    </div>

                    {/* Email support */}
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-left">
                      <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                        <span className="text-xs font-extrabold text-slate-950">Field: Coordinator Support Email</span>
                        <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={support.email_enabled} 
                            onChange={() => setSupport({ ...support, email_enabled: !support.email_enabled })} 
                          /> Display
                        </label>
                      </div>
                      <input 
                        type="email" 
                        value={support.support_email || ''} 
                        onChange={(e) => setSupport({ ...support, support_email: e.target.value })}
                        placeholder="Support email address" 
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono" 
                      />
                    </div>

                    {/* Physical address */}
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-left">
                      <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                        <span className="text-xs font-extrabold text-slate-950">Field: Physical Office Address</span>
                        <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={support.address_enabled} 
                            onChange={() => setSupport({ ...support, address_enabled: !support.address_enabled })} 
                          /> Display
                        </label>
                      </div>
                      <textarea 
                        rows={2}
                        value={support.office_address || ''} 
                        onChange={(e) => setSupport({ ...support, office_address: e.target.value })}
                        placeholder="Physical coordinate parameters..." 
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs resize-none leading-relaxed" 
                      />
                    </div>

                    {/* Consultation hub */}
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-left">
                      <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                        <span className="text-xs font-extrabold text-slate-950">Field: Consultation Hub Name</span>
                        <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={support.hub_enabled} 
                            onChange={() => setSupport({ ...support, hub_enabled: !support.hub_enabled })} 
                          /> Display
                        </label>
                      </div>
                      <input 
                        type="text" 
                        value={support.consultation_hub || ''} 
                        onChange={(e) => setSupport({ ...support, consultation_hub: e.target.value })}
                        placeholder="e.g. counseling main hub desk" 
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" 
                      />
                    </div>

                    {/* Hours timing */}
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-left">
                      <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                        <span className="text-xs font-extrabold text-slate-950">Field: Standard Working Hours</span>
                        <label className="text-[10px] text-slate-600 font-bold flex items-center gap-1 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={support.hours_enabled} 
                            onChange={() => setSupport({ ...support, hours_enabled: !support.hours_enabled })} 
                          /> Display
                        </label>
                      </div>
                      <input 
                        type="text" 
                        value={support.working_hours || ''} 
                        onChange={(e) => setSupport({ ...support, working_hours: e.target.value })}
                        placeholder="e.g. 10:00 AM - 6:00 PM (Monday - Saturday)" 
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" 
                      />
                    </div>
                  </div>
                </div>

                {/* Social links manager under Column 1 */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">Social Network Redirect Bookmarks</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Control platforms and target links rendered in Column 1 profiles.</p>
                  </div>

                  <div className="space-y-2.5">
                    {socialLinks.map((social) => (
                      <div key={social.id} className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                        <div className="space-y-0.5 text-left">
                          <p className="text-xs font-bold text-slate-900 flex items-center gap-2">
                            <span className="text-[9px] bg-slate-900 text-slate-200 px-1.5 py-0.5 rounded font-mono uppercase font-black">{social.icon}</span>
                            <span>{social.platform}</span>
                          </p>
                          <span className="text-[10px] font-mono text-purple-600 truncate max-w-xs block">{social.url}</span>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => handleRemoveSocial(social.id)}
                          className="p-1 border border-red-100 bg-red-50 text-red-600 rounded hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add social redirect form */}
                  <div className="bg-slate-50/40 border border-dashed border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                    <p className="text-xs font-bold text-slate-800 sm:col-span-3">➕ Add New Social Link</p>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Platform Label</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Telegram"
                        value={newSocial.platform}
                        onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Lucide Icon Name</label>
                      <select 
                        value={newSocial.icon}
                        onChange={(e) => setNewSocial({ ...newSocial, icon: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                      >
                        <option value="Youtube">Youtube</option>
                        <option value="Instagram">Instagram</option>
                        <option value="Facebook">Facebook</option>
                        <option value="Send">Telegram / Send</option>
                        <option value="Linkedin">Linkedin</option>
                        <option value="Twitter">Twitter / X</option>
                        <option value="Globe">Globe / Other</option>
                      </select>
                    </div>
                    <div className="space-y-1 sm:col-span-3">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Redirection Link / URL</label>
                      <input 
                        type="text" 
                        placeholder="e.g. https://t.me/rxmedvision"
                        value={newSocial.url}
                        onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white font-mono"
                      />
                    </div>
                    <div className="sm:col-span-3 text-right">
                      <button 
                        type="button" 
                        onClick={handleAddSocial}
                        className="px-4 py-1.5 bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold rounded-lg cursor-pointer"
                      >
                        Add Social Link
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: THEMES & DESIGN PARAMETERS */}
            {activeSubTab === 'design' && (
              <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">Theme Styling & Design Matrices</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Control styling hex overrides, fonts, letter spacings, and margin padding controls.</p>
                </div>

                <div className="space-y-5">
                  <h4 className="text-xs font-extrabold text-slate-950 uppercase tracking-wide border-b border-slate-50 pb-1">Hex Color Palette Overrides</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Background */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Footer Background Color</label>
                      <div className="flex gap-2">
                        <input 
                          type="color" 
                          value={design.color_bg}
                          onChange={(e) => setDesign({ ...design, color_bg: e.target.value })}
                          className="h-8 w-8 rounded border border-slate-200 cursor-pointer p-0 shrink-0"
                        />
                        <input 
                          type="text" 
                          value={design.color_bg}
                          onChange={(e) => setDesign({ ...design, color_bg: e.target.value })}
                          className="flex-1 px-2 py-1.5 border border-slate-200 rounded text-xs font-mono"
                        />
                      </div>
                    </div>

                    {/* Headings */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Headings Color</label>
                      <div className="flex gap-2">
                        <input 
                          type="color" 
                          value={design.color_headings}
                          onChange={(e) => setDesign({ ...design, color_headings: e.target.value })}
                          className="h-8 w-8 rounded border border-slate-200 cursor-pointer p-0 shrink-0"
                        />
                        <input 
                          type="text" 
                          value={design.color_headings}
                          onChange={(e) => setDesign({ ...design, color_headings: e.target.value })}
                          className="flex-1 px-2 py-1.5 border border-slate-200 rounded text-xs font-mono"
                        />
                      </div>
                    </div>

                    {/* Links */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">General Links Color</label>
                      <div className="flex gap-2">
                        <input 
                          type="color" 
                          value={design.color_links}
                          onChange={(e) => setDesign({ ...design, color_links: e.target.value })}
                          className="h-8 w-8 rounded border border-slate-200 cursor-pointer p-0 shrink-0"
                        />
                        <input 
                          type="text" 
                          value={design.color_links}
                          onChange={(e) => setDesign({ ...design, color_links: e.target.value })}
                          className="flex-1 px-2 py-1.5 border border-slate-200 rounded text-xs font-mono"
                        />
                      </div>
                    </div>

                    {/* Descriptions */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Description / Text Color</label>
                      <div className="flex gap-2">
                        <input 
                          type="color" 
                          value={design.color_description}
                          onChange={(e) => setDesign({ ...design, color_description: e.target.value })}
                          className="h-8 w-8 rounded border border-slate-200 cursor-pointer p-0 shrink-0"
                        />
                        <input 
                          type="text" 
                          value={design.color_description}
                          onChange={(e) => setDesign({ ...design, color_description: e.target.value })}
                          className="flex-1 px-2 py-1.5 border border-slate-200 rounded text-xs font-mono"
                        />
                      </div>
                    </div>

                    {/* Link hover */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Active Links Hover Color</label>
                      <div className="flex gap-2">
                        <input 
                          type="color" 
                          value={design.color_hover}
                          onChange={(e) => setDesign({ ...design, color_hover: e.target.value })}
                          className="h-8 w-8 rounded border border-slate-200 cursor-pointer p-0 shrink-0"
                        />
                        <input 
                          type="text" 
                          value={design.color_hover}
                          onChange={(e) => setDesign({ ...design, color_hover: e.target.value })}
                          className="flex-1 px-2 py-1.5 border border-slate-200 rounded text-xs font-mono"
                        />
                      </div>
                    </div>

                    {/* Borders & Divs */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Borders & Divs Line Color</label>
                      <div className="flex gap-2">
                        <input 
                          type="color" 
                          value={design.color_borders}
                          onChange={(e) => setDesign({ ...design, color_borders: e.target.value })}
                          className="h-8 w-8 rounded border border-slate-200 cursor-pointer p-0 shrink-0"
                        />
                        <input 
                          type="text" 
                          value={design.color_borders}
                          onChange={(e) => setDesign({ ...design, color_borders: e.target.value })}
                          className="flex-1 px-2 py-1.5 border border-slate-200 rounded text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <h4 className="text-xs font-extrabold text-slate-950 uppercase tracking-wide border-b border-slate-50 pt-4 pb-1">Typography & Font Sizes</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Headings Font Size</label>
                      <select 
                        value={design.font_heading_size}
                        onChange={(e) => setDesign({ ...design, font_heading_size: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded text-xs focus:outline-none"
                      >
                        <option value="xs">Extra Small (11px)</option>
                        <option value="sm">Small (12-14px)</option>
                        <option value="md">Medium (14-16px)</option>
                        <option value="lg">Large (16-18px)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Text / Link Font Size</label>
                      <select 
                        value={design.font_text_size}
                        onChange={(e) => setDesign({ ...design, font_text_size: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded text-xs focus:outline-none"
                      >
                        <option value="xs">Extra Small (11-12px)</option>
                        <option value="sm">Small (12-14px)</option>
                        <option value="md">Medium (14-16px)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Headings Font Weight</label>
                      <select 
                        value={design.font_weight}
                        onChange={(e) => setDesign({ ...design, font_weight: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded text-xs focus:outline-none"
                      >
                        <option value="normal">Normal (400)</option>
                        <option value="medium">Medium (500)</option>
                        <option value="semibold">Semibold (600)</option>
                        <option value="bold">Bold (700)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Letter Spacing (Kerning)</label>
                      <select 
                        value={design.letter_spacing}
                        onChange={(e) => setDesign({ ...design, letter_spacing: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded text-xs focus:outline-none"
                      >
                        <option value="normal">Normal Tracking</option>
                        <option value="wide">Wide (0.025em)</option>
                        <option value="wider">Wider (0.05em)</option>
                      </select>
                    </div>
                  </div>

                  <h4 className="text-xs font-extrabold text-slate-950 uppercase tracking-wide border-b border-slate-50 pt-4 pb-1">Spacing, Padding & Grid Layouts</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Top Padding Height</label>
                      <select 
                        value={design.spacing_top_padding}
                        onChange={(e) => setDesign({ ...design, spacing_top_padding: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded text-xs focus:outline-none"
                      >
                        <option value="pt-10">Compact (pt-10 / 40px)</option>
                        <option value="pt-12">Balanced (pt-12 / 48px)</option>
                        <option value="pt-16">Comfortable (pt-16 / 64px)</option>
                        <option value="pt-20">Loose (pt-20 / 80px)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Bottom Padding Height</label>
                      <select 
                        value={design.spacing_bottom_padding}
                        onChange={(e) => setDesign({ ...design, spacing_bottom_padding: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded text-xs focus:outline-none"
                      >
                        <option value="pb-6">Compact (pb-6 / 24px)</option>
                        <option value="pb-10">Balanced (pb-10 / 40px)</option>
                        <option value="pb-16">Comfortable (pb-16 / 64px)</option>
                        <option value="pb-20">Loose (pb-20 / 80px)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Column Gap (Grid Spacing)</label>
                      <select 
                        value={design.spacing_column_gap}
                        onChange={(e) => setDesign({ ...design, spacing_column_gap: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded text-xs focus:outline-none"
                      >
                        <option value="gap-6">Compact (gap-6 / 24px)</option>
                        <option value="gap-8">Balanced (gap-8 / 32px)</option>
                        <option value="gap-12">Comfortable (gap-12 / 48px)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Sub-Section Spacings</label>
                      <select 
                        value={design.spacing_section_gap}
                        onChange={(e) => setDesign({ ...design, spacing_section_gap: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded text-xs focus:outline-none"
                      >
                        <option value="space-y-6">Compact (6)</option>
                        <option value="space-y-10">Balanced (10)</option>
                        <option value="space-y-16">Loose (16)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: VISIBILITY TOGGLES */}
            {activeSubTab === 'visibility' && (
              <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">Visibility & Layout Toggles</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Configure which sections are displayed or hidden across the public website footer.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* enable_cta */}
                  <div 
                    onClick={() => setVisibility({ ...visibility, enable_cta: !visibility.enable_cta })}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                      visibility.enable_cta ? 'border-blue-200 bg-blue-50/20' : 'border-slate-100 bg-slate-50/20 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="text-left space-y-0.5">
                      <span className="text-xs font-bold text-slate-900">CTA Card Banner</span>
                      <p className="text-[10px] text-slate-400 font-medium">Top level dynamic CTA container</p>
                    </div>
                    {visibility.enable_cta ? <ToggleRight className="h-8 w-8 text-blue-600 shrink-0" /> : <ToggleLeft className="h-8 w-8 text-slate-300 shrink-0" />}
                  </div>

                  {/* enable_company */}
                  <div 
                    onClick={() => setVisibility({ ...visibility, enable_company: !visibility.enable_company })}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                      visibility.enable_company ? 'border-blue-200 bg-blue-50/20' : 'border-slate-100 bg-slate-50/20 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="text-left space-y-0.5">
                      <span className="text-xs font-bold text-slate-900">Column 1: Company Profile</span>
                      <p className="text-[10px] text-slate-400 font-medium">Logos, descriptions, social media tags</p>
                    </div>
                    {visibility.enable_company ? <ToggleRight className="h-8 w-8 text-blue-600 shrink-0" /> : <ToggleLeft className="h-8 w-8 text-slate-300 shrink-0" />}
                  </div>

                  {/* enable_counselling_hub */}
                  <div 
                    onClick={() => setVisibility({ ...visibility, enable_counselling_hub: !visibility.enable_counselling_hub })}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                      visibility.enable_counselling_hub ? 'border-blue-200 bg-blue-50/20' : 'border-slate-100 bg-slate-50/20 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="text-left space-y-0.5">
                      <span className="text-xs font-bold text-slate-900">Column 2: Counselling Hub</span>
                      <p className="text-[10px] text-slate-400 font-medium">Bookmarks, shortcut links directories</p>
                    </div>
                    {visibility.enable_counselling_hub ? <ToggleRight className="h-8 w-8 text-blue-600 shrink-0" /> : <ToggleLeft className="h-8 w-8 text-slate-300 shrink-0" />}
                  </div>

                  {/* enable_policy */}
                  <div 
                    onClick={() => setVisibility({ ...visibility, enable_policy: !visibility.enable_policy })}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                      visibility.enable_policy ? 'border-blue-200 bg-blue-50/20' : 'border-slate-100 bg-slate-50/20 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="text-left space-y-0.5">
                      <span className="text-xs font-bold text-slate-900">Column 3: Policy & Terms</span>
                      <p className="text-[10px] text-slate-400 font-medium">Official regulatory compliance bookmarks</p>
                    </div>
                    {visibility.enable_policy ? <ToggleRight className="h-8 w-8 text-blue-600 shrink-0" /> : <ToggleLeft className="h-8 w-8 text-slate-300 shrink-0" />}
                  </div>

                  {/* enable_support */}
                  <div 
                    onClick={() => setVisibility({ ...visibility, enable_support: !visibility.enable_support })}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                      visibility.enable_support ? 'border-blue-200 bg-blue-50/20' : 'border-slate-100 bg-slate-50/20 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="text-left space-y-0.5">
                      <span className="text-xs font-bold text-slate-900">Column 4: Support Desk</span>
                      <p className="text-[10px] text-slate-400 font-medium">Hotlines, coordinator hours, physical maps</p>
                    </div>
                    {visibility.enable_support ? <ToggleRight className="h-8 w-8 text-blue-600 shrink-0" /> : <ToggleLeft className="h-8 w-8 text-slate-300 shrink-0" />}
                  </div>

                  {/* enable_social */}
                  <div 
                    onClick={() => setVisibility({ ...visibility, enable_social: !visibility.enable_social })}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                      visibility.enable_social ? 'border-blue-200 bg-blue-50/20' : 'border-slate-100 bg-slate-50/20 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="text-left space-y-0.5">
                      <span className="text-xs font-bold text-slate-900">Social Badges</span>
                      <p className="text-[10px] text-slate-400 font-medium">Floating quick icons for networks</p>
                    </div>
                    {visibility.enable_social ? <ToggleRight className="h-8 w-8 text-blue-600 shrink-0" /> : <ToggleLeft className="h-8 w-8 text-slate-300 shrink-0" />}
                  </div>

                  {/* enable_copyright */}
                  <div 
                    onClick={() => setVisibility({ ...visibility, enable_copyright: !visibility.enable_copyright })}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                      visibility.enable_copyright ? 'border-blue-200 bg-blue-50/20' : 'border-slate-100 bg-slate-50/20 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="text-left space-y-0.5">
                      <span className="text-xs font-bold text-slate-900">Copyright Line</span>
                      <p className="text-[10px] text-slate-400 font-medium">Brand claims and advisory disclaimers</p>
                    </div>
                    {visibility.enable_copyright ? <ToggleRight className="h-8 w-8 text-blue-600 shrink-0" /> : <ToggleLeft className="h-8 w-8 text-slate-300 shrink-0" />}
                  </div>

                  {/* enable_bottom_tags */}
                  <div 
                    onClick={() => setVisibility({ ...visibility, enable_bottom_tags: !visibility.enable_bottom_tags })}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                      visibility.enable_bottom_tags ? 'border-blue-200 bg-blue-50/20' : 'border-slate-100 bg-slate-50/20 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="text-left space-y-0.5">
                      <span className="text-xs font-bold text-slate-900">Bottom Margin Tags</span>
                      <p className="text-[10px] text-slate-400 font-medium">Verify seals and ISO tags lists</p>
                    </div>
                    {visibility.enable_bottom_tags ? <ToggleRight className="h-8 w-8 text-blue-600 shrink-0" /> : <ToggleLeft className="h-8 w-8 text-slate-300 shrink-0" />}
                  </div>
                </div>
              </div>
            )}

            {/* Core Action Publish Button */}
            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center space-x-2 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-full text-xs sm:text-sm shadow-md transition duration-200 cursor-pointer disabled:opacity-50"
            >
              <Save className="h-4.5 w-4.5" />
              <span>{saving ? 'Registering Proposed Edits...' : 'Publish / Propose Dynamic Footer Updates'}</span>
            </button>

          </form>
        </div>

        {/* Right Column: Real-Time Live Preview Pane (col-span-5) */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 text-white flex items-center justify-between shadow-md">
            <div className="text-left">
              <span className="text-[9px] bg-blue-600 text-white font-mono font-bold tracking-wider px-2 py-0.5 rounded-md uppercase">Live Preview</span>
              <h3 className="font-bold text-sm sm:text-base text-white mt-1">Real-Time Interactive Render</h3>
              <p className="text-[10px] text-slate-400 leading-normal">See styling coordinates and list directories update instantly as you type.</p>
            </div>
            <Eye className="h-6 w-6 text-blue-500 shrink-0" />
          </div>

          {/* Render container matching the public theme, framed beautifully */}
          <div className="border border-slate-200 rounded-3xl overflow-hidden shadow-xl bg-white p-2">
            <div className="bg-slate-50 py-1 border-b border-slate-200 text-slate-400 text-[10px] font-mono select-none px-4 flex items-center justify-between">
              <span>🖥️ PUBLIC WEBSITE DISPLAY FOOTER FRAME</span>
              <div className="flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-400"></span>
                <span className="h-2 w-2 rounded-full bg-amber-400"></span>
                <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
              </div>
            </div>
            
            <div className="max-h-[500px] overflow-y-auto overflow-x-hidden border border-slate-100 rounded-2xl">
              {/* Dynamic Footer injected with live draft state */}
              <Footer previewData={currentFooterSettings} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
