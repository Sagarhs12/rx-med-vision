import React, { useEffect, useState } from 'react';
import { 
  Settings, Save, RefreshCw, Volume2, ShieldCheck, Phone, 
  HelpCircle, Sparkles, MessageSquare, Globe, Users, History,
  Shield, ToggleLeft, ToggleRight, Check, Key, Eye, Edit, Trash2,
  Lock, AlertTriangle, ArrowUp, ArrowDown, EyeOff
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { dbService } from '../../services/db';
import { WebsiteSettings, Announcement, ApprovalWorkflowConfig, ApprovalModule, AdminPermissions, HomepageSection } from '../../types';

// CMS sub-components
import { AboutUsCMS } from './cms/AboutUsCMS';
import { ContactUsCMS } from './cms/ContactUsCMS';
import { HeaderNavCMS } from './cms/HeaderNavCMS';
import { AnnouncementCMS } from './cms/AnnouncementCMS';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  
  // Tab control
  const [activeTab, setActiveTab] = useState<'general' | 'about_us' | 'contact_us' | 'header_nav' | 'announcements' | 'homepage' | 'workflow'>('general');

  // Settings values state
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Form Fields
  const [whatsapp, setWhatsapp] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [tagline, setTagline] = useState('');
  const [heroDesc, setHeroDesc] = useState('');
  
  // Announcement fields
  const [annEnabled, setAnnEnabled] = useState(true);
  const [annText, setAnnText] = useState('');
  const [annSpeed, setAnnSpeed] = useState(15);

  // Personal Password Change Fields
  const [personalPass, setPersonalPass] = useState('');
  const [passConfirm, setPassConfirm] = useState('');
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  // Approval Workflow Fields (Super Admin Only)
  const [workflowConfig, setWorkflowConfig] = useState<ApprovalWorkflowConfig | null>(null);
  const [adminPermissions, setAdminPermissions] = useState<AdminPermissions[]>([]);
  const [savingWorkflow, setSavingWorkflow] = useState(false);
  const [workflowSuccess, setWorkflowSuccess] = useState('');

  // Homepage layout fields (Super Admin Only)
  const [homepageSections, setHomepageSections] = useState<HomepageSection[]>([]);
  const [savingLayout, setSavingLayout] = useState(false);
  const [layoutSuccess, setLayoutSuccess] = useState('');

  const loadSettings = async () => {
    const [sData, aData, hSections] = await Promise.all([
      dbService.getSettings(),
      dbService.getAnnouncement(),
      dbService.getHomepageSections()
    ]);

    setSettings(sData);
    setAnnouncement(aData);
    setHomepageSections(hSections);

    if (sData) {
      setWhatsapp(sData.whatsapp_number);
      setPhone(sData.contact_phone);
      setEmail(sData.contact_email);
      setTagline(sData.tagline);
      setHeroDesc(sData.hero_description);
    }

    if (aData) {
      setAnnEnabled(aData.enabled);
      setAnnText(aData.message);
      setAnnSpeed(aData.speed);
    }

    // Load Approval Workflow data if Super Admin
    if (user?.role === 'super_admin') {
      try {
        const [wConf, aPerms] = await Promise.all([
          dbService.getApprovalConfig(),
          dbService.getAdminPermissionsList()
        ]);
        setWorkflowConfig(wConf);
        setAdminPermissions(aPerms);
      } catch (err) {
        console.error('Failed loading approval configuration data', err);
      }
    }

    setLoading(false);
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handlePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (personalPass.trim().length < 6) {
      setPassError('Password must be at least 6 characters long.');
      return;
    }
    if (personalPass !== passConfirm) {
      setPassError('Passwords do not match.');
      return;
    }

    try {
      if (user) {
        await dbService.updateAdminPassword(user.id, personalPass.trim());
        setPassSuccess('Your password has been changed successfully!');
        setPersonalPass('');
        setPassConfirm('');
        setTimeout(() => setPassSuccess(''), 4000);
      }
    } catch (err) {
      setPassError('Error changing password.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');

    try {
      if (!user) return;

      const proposedSettings = {
        whatsapp_number: whatsapp,
        contact_phone: phone,
        contact_email: email,
        tagline: tagline,
        hero_description: heroDesc
      };

      const proposedAnnouncement = {
        enabled: annEnabled,
        message: annText,
        speed: Number(annSpeed)
      };

      // Propose or apply website settings
      const resSettings = await dbService.proposeOrApplyUpdate(
        'website_settings',
        `Update Website Hotline and Taglines`,
        settings,
        proposedSettings,
        user,
        () => dbService.updateSettings(proposedSettings)
      );

      // Propose or apply announcement
      const resAnn = await dbService.proposeOrApplyUpdate(
        'announcements',
        `Update Ticker Alert Bar: "${annText}"`,
        announcement,
        proposedAnnouncement,
        user,
        () => dbService.updateAnnouncement(proposedAnnouncement)
      );

      if (resSettings.status === 'pending_approval' || resAnn.status === 'pending_approval') {
        setSuccess('Changes held for review! The Super Admin has been notified to approve these updates.');
      } else {
        setSuccess('Configuration successfully saved. Dynamic system caches purged!');
      }

      setTimeout(() => setSuccess(''), 6000);
      loadSettings();
    } catch (err) {
      alert('Error updating configuration parameters');
    } finally {
      setSaving(false);
    }
  };

  // Toggle approval requirement for a module
  const handleToggleModuleApproval = (moduleKey: ApprovalModule) => {
    if (!workflowConfig) return;
    const updatedApprovals = {
      ...workflowConfig.module_approvals,
      [moduleKey]: !workflowConfig.module_approvals[moduleKey]
    };
    setWorkflowConfig({
      ...workflowConfig,
      module_approvals: updatedApprovals
    });
  };

  // Toggle boolean config parameters
  const handleToggleWorkflowBool = (key: keyof Omit<ApprovalWorkflowConfig, 'id' | 'module_approvals' | 'max_versions'>) => {
    if (!workflowConfig) return;
    setWorkflowConfig({
      ...workflowConfig,
      [key]: !workflowConfig[key]
    });
  };

  // Toggle specific permission for an administrator
  const handleToggleAdminPermission = (adminId: string, permissionKey: 'view' | 'create' | 'edit' | 'delete' | 'approve' | 'publish') => {
    const updated = adminPermissions.map(admin => {
      if (admin.id === adminId) {
        return {
          ...admin,
          permissions: {
            ...admin.permissions,
            [permissionKey]: !admin.permissions[permissionKey]
          }
        };
      }
      return admin;
    });
    setAdminPermissions(updated);
  };

  // Save Approval Workflow & Permissions Changes
  const handleSaveWorkflowSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workflowConfig) return;
    setSavingWorkflow(true);
    setWorkflowSuccess('');

    try {
      // 1. Update general configurations
      await dbService.updateApprovalConfig(workflowConfig);

      // 2. Update each admin's permissions
      await Promise.all(
        adminPermissions.map(admin => 
          dbService.updateAdminPermissions(admin.id, admin.permissions)
        )
      );

      // Force update of internal auth localStorage permissions
      localStorage.setItem('rxmed_admin_permissions', JSON.stringify(adminPermissions));

      setWorkflowSuccess('Approval workflow settings and custom administrator permissions updated successfully!');
      setTimeout(() => setWorkflowSuccess(''), 5000);
      loadSettings();
    } catch (err) {
      alert('Failed saving approval configuration.');
    } finally {
      setSavingWorkflow(false);
    }
  };

  // Toggle section visibility
  const handleToggleSection = (id: string) => {
    setHomepageSections(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  };

  // Move section Up or Down
  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    const updated = [...homepageSections];
    if (direction === 'up' && index > 0) {
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
    } else if (direction === 'down' && index < updated.length - 1) {
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
    }
    // Re-index display_order
    updated.forEach((sec, idx) => {
      sec.display_order = idx + 1;
    });
    setHomepageSections(updated);
  };

  // Save homepage layout
  const handleSaveLayout = async () => {
    setSavingLayout(true);
    setLayoutSuccess('');
    try {
      const res = await dbService.proposeOrApplyUpdate(
        'homepage_sections',
        'Reorder and Toggle Homepage Sections',
        null,
        homepageSections,
        user!,
        async () => {
          return await dbService.updateHomepageSections(homepageSections);
        }
      );
      if (res.status === 'pending_approval') {
        setLayoutSuccess('Your homepage layout proposed changes have been submitted for approval workflow review!');
      } else {
        setLayoutSuccess('Homepage layout and sections order updated successfully!');
      }
      setTimeout(() => setLayoutSuccess(''), 5000);
      loadSettings();
    } catch (err) {
      alert('Failed saving layout configuration.');
    } finally {
      setSavingLayout(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-gray-400 font-bold">Synchronizing global settings...</div>;
  }

  // Define clear modules list for UI toggle rendering
  const modulesList: { key: ApprovalModule; label: string; desc: string }[] = [
    { key: 'website_settings', label: 'Website Settings', desc: 'Global name, tagline, policies, and links config' },
    { key: 'homepage_content', label: 'Homepage Content', desc: 'Custom content structures shown on landing page' },
    { key: 'hero_banner', label: 'Hero Banner', desc: 'Visual title banners and introductory descriptions' },
    { key: 'pdf_products', label: 'PDF Products', desc: 'Catalog of NEET PG/INI CET counseling guidance ebooks' },
    { key: 'pdf_bundles', label: 'PDF Bundles', desc: 'Bundles grouping multiple guidance medical ebooks' },
    { key: 'counselling_plans', label: 'Counselling Plans', desc: 'Dynamic counselor call packages and features' },
    { key: 'contact_details', label: 'Contact Details', desc: 'Support emails, hotlines, and coordinates' },
    { key: 'announcements', label: 'Announcements', desc: 'Marquee alert scrolling text banner messages' },
    { key: 'seo_settings', label: 'SEO Settings', desc: 'Meta tags, page description indexing keywords' },
    { key: 'branding', label: 'Branding & Identity', desc: 'Logos, Favicons, colors, and styling layouts' },
    { key: 'feature_flags', label: 'Feature Flags', desc: 'Toggling application modules and features on/off' },
    { key: 'youtube_videos', label: 'YouTube Videos', desc: 'Dynamic YouTube high-yield counselor video posts' },
    { key: 'youtube_channel', label: 'YouTube Channel Info', desc: 'YouTube Channel name, subscription link, CTA details' },
    { key: 'homepage_sections', label: 'Homepage Sections', desc: 'Visibility and order of landing page sections' }
  ];

  return (
    <div className="max-w-5xl space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black font-display text-gray-900 flex items-center space-x-2">
            <span>⚙️</span>
            <span>Global Settings & Advanced Access Controls</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Configure metadata, coordinator hotlines, ticker bar alerts, secure authentication parameters, and multi-user workflow approvals.
          </p>
        </div>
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

      {/* Tab Selectors (Responsive Grid/Flex Pill Row) */}
      <div className="flex flex-wrap gap-1.5 bg-slate-200/60 p-1 rounded-2xl w-full border border-slate-200">
        <button
          onClick={() => setActiveTab('general')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'general'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Settings className="h-4 w-4" />
          <span>General & Password</span>
        </button>

        <button
          onClick={() => setActiveTab('about_us')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'about_us'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Globe className="h-4 w-4 text-blue-600" />
          <span>About Us CMS</span>
        </button>

        <button
          onClick={() => setActiveTab('contact_us')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'contact_us'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Phone className="h-4 w-4 text-emerald-600" />
          <span>Contact Us CMS</span>
        </button>

        <button
          onClick={() => setActiveTab('header_nav')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'header_nav'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sparkles className="h-4 w-4 text-amber-500" />
          <span>Header & Navigation</span>
        </button>

        <button
          onClick={() => setActiveTab('announcements')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'announcements'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Volume2 className="h-4 w-4 text-rose-500" />
          <span>Announcement Ticker</span>
        </button>

        <button
          onClick={() => setActiveTab('homepage')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'homepage'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Globe className="h-4 w-4" />
          <span>Homepage Sections</span>
        </button>

        {user?.role === 'super_admin' && (
          <button
            onClick={() => setActiveTab('workflow')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'workflow'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Shield className="h-4 w-4" />
            <span>Workflow & Permissions</span>
          </button>
        )}
      </div>

      {activeTab === 'general' ? (
        <div className="space-y-6">
          {/* Personal Password Change Form (Accessible to All) */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-3xs space-y-5">
            <div className="border-b border-gray-100 pb-3 flex items-center space-x-2">
              <ShieldCheck className="h-5 w-5 text-blue-700" />
              <h3 className="font-extrabold text-gray-900 text-sm sm:text-base">Change Administrator Password</h3>
            </div>

            {passSuccess && (
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3.5 text-xs text-emerald-800 font-extrabold">
                ✨ {passSuccess}
              </div>
            )}

            {passError && (
              <div className="bg-rose-50 border border-rose-100 rounded-xl p-3.5 text-xs text-rose-800 font-bold">
                ⚠️ {passError}
              </div>
            )}

            <form onSubmit={handlePasswordChangeSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-500 uppercase">New Password *</label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={personalPass}
                  onChange={(e) => setPersonalPass(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-500 uppercase">Confirm New Password *</label>
                <input
                  type="password"
                  required
                  placeholder="Repeat password"
                  value={passConfirm}
                  onChange={(e) => setPassConfirm(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs cursor-pointer shadow-xs"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>

          {user?.role === 'super_admin' && (
            <>
              {success && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-xs text-emerald-800 font-extrabold flex items-center space-x-2 animate-bounce">
                  <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
                  <span>✨ {success}</span>
                </div>
              )}

              {/* Main Settings Form */}
              <form onSubmit={handleSave} className="space-y-6">
                
                {/* Module 1: WhatsApp & Contact Info */}
                <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-3xs space-y-5">
                  <div className="border-b border-gray-100 pb-3 flex items-center space-x-2">
                    <Phone className="h-5 w-5 text-blue-700" />
                    <h3 className="font-extrabold text-gray-900 text-sm sm:text-base">Coordinator Hotline & WhatsApp redirects</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* WhatsApp */}
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <label className="text-[11px] font-bold text-gray-500 uppercase">WhatsApp Number *</label>
                        <span className="text-[10px] text-emerald-600 font-bold font-mono">WABA API Format</span>
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 919429429420"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none focus:border-blue-600 font-mono"
                      />
                      <span className="text-[9px] text-gray-400 block font-medium">Include country code without + or spacing (e.g. 919876543210).</span>
                    </div>

                    {/* Support phone */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-500 uppercase">Display Phone *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. +91 94294 29420"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    {/* Email display */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-500 uppercase">Support Email *</label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. support@rxmedvision.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>
                </div>

                {/* Module 2: Landing Hero settings */}
                <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-3xs space-y-5">
                  <div className="border-b border-gray-100 pb-3 flex items-center space-x-2">
                    <Globe className="h-5 w-5 text-blue-700" />
                    <h3 className="font-extrabold text-gray-900 text-sm sm:text-base">Landing Page Hero Specifications</h3>
                  </div>

                  <div className="space-y-4">
                    {/* Tagline */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-500 uppercase">Hero Tagline *</label>
                      <input
                        type="text"
                        required
                        value={tagline}
                        onChange={(e) => setTagline(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    {/* Hero description */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-500 uppercase">Hero Description Paragraph *</label>
                      <textarea
                        rows={3}
                        required
                        value={heroDesc}
                        onChange={(e) => setHeroDesc(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none focus:border-blue-600 resize-none leading-relaxed"
                      ></textarea>
                    </div>
                  </div>
                </div>

                {/* Module 3: Announcement Bar scrolls */}
                <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-3xs space-y-5">
                  <div className="border-b border-gray-100 pb-3 flex items-center space-x-2">
                    <Volume2 className="h-5 w-5 text-blue-700" />
                    <h3 className="font-extrabold text-gray-900 text-sm sm:text-base">Ticker Alert Bar Announcement</h3>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 bg-blue-50/50 p-3 rounded-2xl border border-blue-100">
                      <input
                        type="checkbox"
                        id="annEnabled"
                        checked={annEnabled}
                        onChange={(e) => setAnnEnabled(e.target.checked)}
                        className="h-4.5 w-4.5 border-gray-300 rounded text-blue-600"
                      />
                      <label htmlFor="annEnabled" className="text-xs font-extrabold text-blue-900 cursor-pointer">
                        Enable Announcement Bar on Landing Page
                      </label>
                    </div>

                    {/* Announcement text */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-500 uppercase">Announcement Ticker Alert Text *</label>
                      <input
                        type="text"
                        required
                        value={annText}
                        onChange={(e) => setAnnText(e.target.value)}
                        placeholder="Alert text scrolling in the bar..."
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    {/* Speed slider */}
                    <div className="space-y-1.5 max-w-sm">
                      <div className="flex justify-between text-[11px] font-bold text-gray-500 uppercase">
                        <span>Scroll Marquee Speed</span>
                        <span className="text-blue-700 font-bold">{annSpeed} seconds (Loop transition duration)</span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={40}
                        value={annSpeed}
                        onChange={(e) => setAnnSpeed(Number(e.target.value))}
                        className="w-full accent-blue-700 cursor-pointer"
                      />
                      <p className="text-[9px] text-gray-400 font-semibold">Lower duration value results in rapid scrolls. High values yield comfortable readable tempos.</p>
                    </div>
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full flex items-center justify-center space-x-2 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-full text-xs sm:text-sm shadow-md transition duration-200 cursor-pointer disabled:opacity-50"
                >
                  <Save className="h-4.5 w-4.5" />
                  <span>{saving ? 'Saving System Changes...' : 'Save Global Parameters'}</span>
                </button>

              </form>
            </>
          )}
        </div>
      ) : (
        /* Approval Workflow Tab (Super Admin Exclusive) */
        <form onSubmit={handleSaveWorkflowSettings} className="space-y-6">
          {workflowSuccess && (
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-xs text-emerald-800 font-extrabold flex items-center space-x-2">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
              <span>✨ {workflowSuccess}</span>
            </div>
          )}

          {/* Module Approval Toggle Panel */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-3xs space-y-6">
            <div className="border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-gray-900 text-sm sm:text-base flex items-center space-x-2">
                <span>🛡️</span>
                <span>Select Modules Requiring Editorial Approval</span>
              </h3>
              <p className="text-[11px] text-gray-400 mt-1">
                When enabled, changes submitted by standard Admins/Sub Admins will be held as Drafts and require Super Admin approval to go live.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {modulesList.map((m) => {
                const isRequired = workflowConfig?.module_approvals[m.key] || false;
                return (
                  <div 
                    key={m.key} 
                    onClick={() => handleToggleModuleApproval(m.key)}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                      isRequired 
                        ? 'border-blue-200 bg-blue-50/20' 
                        : 'border-gray-100 bg-gray-50/20 hover:bg-gray-50/50'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <span className="text-xs font-extrabold text-gray-900">{m.label}</span>
                      <p className="text-[10px] text-gray-400 font-medium">{m.desc}</p>
                    </div>

                    <button 
                      type="button"
                      className="text-blue-700 hover:text-blue-800 transition"
                    >
                      {isRequired ? (
                        <ToggleRight className="h-8 w-8 text-blue-600" />
                      ) : (
                        <ToggleLeft className="h-8 w-8 text-gray-300" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* General Workflow Rule Configs */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-3xs space-y-6">
            <div className="border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-gray-900 text-sm sm:text-base flex items-center space-x-2">
                <span>⚡</span>
                <span>Approval Workflow Logic Configurations</span>
              </h3>
              <p className="text-[11px] text-gray-400 mt-1">Configure automated behaviors, comment enforcement, and database constraints.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Force approval for ALL changes */}
              <div className="flex items-start space-x-3 bg-slate-50 p-4 rounded-2xl border border-gray-100">
                <input
                  type="checkbox"
                  id="require_approval_all"
                  checked={workflowConfig?.require_approval_all || false}
                  onChange={() => handleToggleWorkflowBool('require_approval_all')}
                  className="h-4.5 w-4.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-0.5"
                />
                <div>
                  <label htmlFor="require_approval_all" className="text-xs font-black text-gray-900 cursor-pointer">
                    Enforce Absolute Verification Mode
                  </label>
                  <p className="text-[10px] text-gray-400 mt-0.5 font-medium">Overrides individual modules, making approval mandatory for all operations.</p>
                </div>
              </div>

              {/* Version History Tracking */}
              <div className="flex items-start space-x-3 bg-slate-50 p-4 rounded-2xl border border-gray-100">
                <input
                  type="checkbox"
                  id="enable_version_history"
                  checked={workflowConfig?.enable_version_history || false}
                  onChange={() => handleToggleWorkflowBool('enable_version_history')}
                  className="h-4.5 w-4.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-0.5"
                />
                <div>
                  <label htmlFor="enable_version_history" className="text-xs font-black text-gray-900 cursor-pointer">
                    Enable Database Version History tracking
                  </label>
                  <p className="text-[10px] text-gray-400 mt-0.5 font-medium">Record every published revision and enable one-click recovery.</p>
                </div>
              </div>

              {/* Require Rejection Reason Comments */}
              <div className="flex items-start space-x-3 bg-slate-50 p-4 rounded-2xl border border-gray-100">
                <input
                  type="checkbox"
                  id="require_comment_rejection"
                  checked={workflowConfig?.require_comment_rejection || false}
                  onChange={() => handleToggleWorkflowBool('require_comment_rejection')}
                  className="h-4.5 w-4.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-0.5"
                />
                <div>
                  <label htmlFor="require_comment_rejection" className="text-xs font-black text-gray-900 cursor-pointer">
                    Enforce Rejection Explanations
                  </label>
                  <p className="text-[10px] text-gray-400 mt-0.5 font-medium">Super Admin must write comments before rejecting a draft review.</p>
                </div>
              </div>

              {/* Enable Scheduled publishing */}
              <div className="flex items-start space-x-3 bg-slate-50 p-4 rounded-2xl border border-gray-100">
                <input
                  type="checkbox"
                  id="enable_scheduled_publishing"
                  checked={workflowConfig?.enable_scheduled_publishing || false}
                  onChange={() => handleToggleWorkflowBool('enable_scheduled_publishing')}
                  className="h-4.5 w-4.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-0.5"
                />
                <div>
                  <label htmlFor="enable_scheduled_publishing" className="text-xs font-black text-gray-900 cursor-pointer">
                    Enable Scheduled Publishing Loops
                  </label>
                  <p className="text-[10px] text-gray-400 mt-0.5 font-medium">Schedule approved changes to apply automatically at exact timestamps.</p>
                </div>
              </div>

              {/* Auto publish trusted admins */}
              <div className="flex items-start space-x-3 bg-slate-50 p-4 rounded-2xl border border-gray-100">
                <input
                  type="checkbox"
                  id="auto_publish_trusted"
                  checked={workflowConfig?.auto_publish_trusted || false}
                  onChange={() => handleToggleWorkflowBool('auto_publish_trusted')}
                  className="h-4.5 w-4.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-0.5"
                />
                <div>
                  <label htmlFor="auto_publish_trusted" className="text-xs font-black text-gray-900 cursor-pointer">
                    Bypass Approvals for Trusted Admins
                  </label>
                  <p className="text-[10px] text-gray-400 mt-0.5 font-medium">Optionally allow senior administrators to bypass review checks entirely.</p>
                </div>
              </div>

              {/* Max versions to retain */}
              <div className="space-y-1.5 p-4 rounded-2xl bg-slate-50 border border-gray-100 flex flex-col justify-center">
                <div className="flex justify-between text-[11px] font-bold text-gray-500 uppercase">
                  <span>Max Versions Retained per Module</span>
                  <span className="text-blue-700 font-bold">{workflowConfig?.max_versions || 20} versions</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={50}
                  value={workflowConfig?.max_versions || 20}
                  onChange={(e) => setWorkflowConfig(workflowConfig ? { ...workflowConfig, max_versions: Number(e.target.value) } : null)}
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </div>

            </div>
          </div>

          {/* Custom Permissions Level Matrix */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-3xs space-y-6">
            <div className="border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-gray-900 text-sm sm:text-base flex items-center space-x-2">
                <span>🔑</span>
                <span>Custom Administrator Access Permissions Matrix</span>
              </h3>
              <p className="text-[11px] text-gray-400 mt-1">Configure view, edit, draft creation, deletion, and publishing capabilities per user level.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-slate-200 uppercase font-mono tracking-wider text-[9px]">
                    <th className="px-4 py-3">Administrator Name</th>
                    <th className="px-4 py-3">Role Level</th>
                    <th className="px-3 py-3 text-center">View</th>
                    <th className="px-3 py-3 text-center">Create Drafts</th>
                    <th className="px-3 py-3 text-center">Edit Drafts</th>
                    <th className="px-3 py-3 text-center">Delete Drafts</th>
                    <th className="px-3 py-3 text-center">Approve Reviews</th>
                    <th className="px-3 py-3 text-center">Publish Live</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {adminPermissions.map((admin) => (
                    <tr key={admin.id} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-4.5">
                        <p className="font-bold text-gray-900 text-xs">{admin.name}</p>
                        <span className="text-[10px] text-gray-400 font-mono font-medium">{admin.email}</span>
                      </td>
                      <td className="px-4 py-4.5">
                        <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${
                          admin.role === 'super_admin'
                            ? 'bg-purple-50 border-purple-200 text-purple-700'
                            : admin.role === 'admin'
                            ? 'bg-blue-50 border-blue-200 text-blue-700'
                            : 'bg-amber-50 border-amber-200 text-amber-700'
                        }`}>
                          {admin.role.replace('_', ' ')}
                        </span>
                      </td>

                      {/* View check */}
                      <td className="px-3 py-4.5 text-center">
                        <input
                          type="checkbox"
                          checked={admin.permissions.view}
                          disabled={admin.role === 'super_admin'}
                          onChange={() => handleToggleAdminPermission(admin.id, 'view')}
                          className="h-4 w-4 text-blue-600 rounded border-gray-300 disabled:opacity-40 cursor-pointer"
                        />
                      </td>

                      {/* Create check */}
                      <td className="px-3 py-4.5 text-center">
                        <input
                          type="checkbox"
                          checked={admin.permissions.create}
                          disabled={admin.role === 'super_admin'}
                          onChange={() => handleToggleAdminPermission(admin.id, 'create')}
                          className="h-4 w-4 text-blue-600 rounded border-gray-300 disabled:opacity-40 cursor-pointer"
                        />
                      </td>

                      {/* Edit check */}
                      <td className="px-3 py-4.5 text-center">
                        <input
                          type="checkbox"
                          checked={admin.permissions.edit}
                          disabled={admin.role === 'super_admin'}
                          onChange={() => handleToggleAdminPermission(admin.id, 'edit')}
                          className="h-4 w-4 text-blue-600 rounded border-gray-300 disabled:opacity-40 cursor-pointer"
                        />
                      </td>

                      {/* Delete check */}
                      <td className="px-3 py-4.5 text-center">
                        <input
                          type="checkbox"
                          checked={admin.permissions.delete}
                          disabled={admin.role === 'super_admin'}
                          onChange={() => handleToggleAdminPermission(admin.id, 'delete')}
                          className="h-4 w-4 text-blue-600 rounded border-gray-300 disabled:opacity-40 cursor-pointer"
                        />
                      </td>

                      {/* Approve check */}
                      <td className="px-3 py-4.5 text-center">
                        <input
                          type="checkbox"
                          checked={admin.permissions.approve}
                          disabled={admin.role !== 'super_admin'} // super_admin only by core design
                          onChange={() => handleToggleAdminPermission(admin.id, 'approve')}
                          className="h-4 w-4 text-purple-600 rounded border-gray-300 disabled:opacity-40 cursor-pointer"
                        />
                      </td>

                      {/* Publish check */}
                      <td className="px-3 py-4.5 text-center">
                        <input
                          type="checkbox"
                          checked={admin.permissions.publish}
                          disabled={admin.role !== 'super_admin'} // super_admin only by core design
                          onChange={() => handleToggleAdminPermission(admin.id, 'publish')}
                          className="h-4 w-4 text-purple-600 rounded border-gray-300 disabled:opacity-40 cursor-pointer"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={savingWorkflow}
            className="w-full flex items-center justify-center space-x-2 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-full text-xs sm:text-sm shadow-md transition duration-200 cursor-pointer disabled:opacity-50"
          >
            <Save className="h-4.5 w-4.5" />
            <span>{savingWorkflow ? 'Applying Access Matrix Changes...' : 'Save Workflow Security Rules'}</span>
          </button>
        </form>
      )}

      {activeTab === 'homepage' && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-3xs space-y-5">
            <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Globe className="h-5 w-5 text-blue-700" />
                <div>
                  <h3 className="font-extrabold text-gray-900 text-sm sm:text-base">Homepage Sections Visibility & Ordering</h3>
                  <p className="text-[10px] text-gray-500">Toggle sections on or off, and move them up/down to configure their live layout.</p>
                </div>
              </div>
            </div>

            {layoutSuccess && (
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3.5 text-xs text-emerald-800 font-extrabold">
                ✨ {layoutSuccess}
              </div>
            )}

            <div className="space-y-3">
              {homepageSections.map((sec, idx) => (
                <div key={sec.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl hover:bg-slate-100/50 transition">
                  <div className="flex items-center space-x-3">
                    <span className="text-[10px] font-mono font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
                      Order: {sec.display_order}
                    </span>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">{sec.label}</p>
                      <p className="text-[10px] text-slate-500 font-mono">ID: {sec.name}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="flex space-x-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveSection(idx, 'up')}
                        className="p-1.5 bg-white border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-30 text-slate-600 cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === homepageSections.length - 1}
                        onClick={() => handleMoveSection(idx, 'down')}
                        className="p-1.5 bg-white border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-30 text-slate-600 cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleSection(sec.id)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center space-x-1 border cursor-pointer ${
                        sec.enabled
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-rose-50 border-rose-200 text-rose-700'
                      }`}
                    >
                      {sec.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      <span>{sec.enabled ? 'Visible' : 'Hidden'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={handleSaveLayout}
                disabled={savingLayout}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center space-x-2 transition cursor-pointer"
              >
                {savingLayout ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span>Propose Layout Saved</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'about_us' && (
        <AboutUsCMS 
          user={user} 
          onSuccess={(msg) => {
            setSuccess(msg);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} 
          onError={(msg) => {
            setError(msg);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} 
        />
      )}

      {activeTab === 'contact_us' && (
        <ContactUsCMS 
          user={user} 
          onSuccess={(msg) => {
            setSuccess(msg);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} 
          onError={(msg) => {
            setError(msg);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} 
        />
      )}

      {activeTab === 'header_nav' && (
        <HeaderNavCMS 
          user={user} 
          onSuccess={(msg) => {
            setSuccess(msg);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} 
          onError={(msg) => {
            setError(msg);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} 
        />
      )}

      {activeTab === 'announcements' && (
        <AnnouncementCMS 
          user={user} 
          onSuccess={(msg) => {
            setSuccess(msg);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} 
          onError={(msg) => {
            setError(msg);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} 
        />
      )}

    </div>
  );
};
