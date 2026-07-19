import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { dbService } from '../../../services/db';
import { HeaderSettings, NavigationMenuItem } from '../../../types';

interface HeaderNavCMSProps {
  user: any;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export const HeaderNavCMS: React.FC<HeaderNavCMSProps> = ({ user, onSuccess, onError }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // States
  const [headerSettings, setHeaderSettings] = useState<HeaderSettings | null>(null);
  const [navItems, setNavItems] = useState<NavigationMenuItem[]>([]);

  // Edits copies
  const [headerForm, setHeaderForm] = useState<HeaderSettings | null>(null);

  // For Adding Navigation Item
  const [newNavItem, setNewNavItem] = useState({ name: '', path: '', enabled: true });

  const loadHeaderNavData = async () => {
    try {
      const [header, menu] = await Promise.all([
        dbService.getHeaderSettings(),
        dbService.getNavigationMenu()
      ]);
      setHeaderSettings(header);
      setHeaderForm(header);
      setNavItems(menu);
    } catch (err) {
      onError('Failed to load Header & Navigation configuration.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHeaderNavData();
  }, []);

  const handleHeaderInputChange = (field: keyof HeaderSettings, value: any) => {
    if (!headerForm) return;
    setHeaderForm({ ...headerForm, [field]: value });
  };

  // Nav Items Actions
  const handleAddNavItem = () => {
    if (!newNavItem.name || !newNavItem.path) {
      alert('Please fill out Name and Link Path');
      return;
    }
    const item: NavigationMenuItem = {
      id: 'nav-' + Date.now(),
      name: newNavItem.name,
      path: newNavItem.path,
      display_order: navItems.length + 1,
      enabled: newNavItem.enabled
    };
    setNavItems([...navItems, item]);
    setNewNavItem({ name: '', path: '', enabled: true });
  };

  const handleDeleteNavItem = (id: string) => {
    const updated = navItems.filter(item => item.id !== id).map((item, idx) => ({ ...item, display_order: idx + 1 }));
    setNavItems(updated);
  };

  const handleMoveNavItem = (index: number, direction: 'up' | 'down') => {
    const updated = [...navItems];
    if (direction === 'up' && index > 0) {
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
    } else if (direction === 'down' && index < updated.length - 1) {
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
    }
    updated.forEach((item, idx) => { item.display_order = idx + 1; });
    setNavItems(updated);
  };

  const handleNavItemToggle = (id: string) => {
    const updated = navItems.map(item => item.id === id ? { ...item, enabled: !item.enabled } : item);
    setNavItems(updated);
  };

  const handleSaveHeaderNav = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!headerForm) return;

    setSaving(true);
    try {
      // 1. Propose or Apply Header Settings
      const resHeader = await dbService.proposeOrApplyUpdate(
        'branding',
        'Update Header brand styling parameters',
        headerSettings,
        headerForm,
        user,
        () => dbService.updateHeaderSettings(headerForm)
      );

      // 2. Propose or Apply Navigation Items
      const resNav = await dbService.proposeOrApplyUpdate(
        'branding',
        'Reorder / Modify Navigation Menu items structure',
        navItems,
        navItems,
        user,
        () => dbService.updateNavigationMenu(navItems)
      );

      if (resHeader.status === 'pending_approval' || resNav.status === 'pending_approval') {
        onSuccess('Your edits have been filed as Draft review proposals for Super Admin approval!');
      } else {
        onSuccess('Header branding and dynamic navigation menu updated successfully!');
      }
      loadHeaderNavData();
    } catch (err: any) {
      onError(err.message || 'Error saving changes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !headerForm) {
    return <div className="py-12 text-center text-slate-500 font-bold font-sans">Syncing Header & Navigation CMS...</div>;
  }

  return (
    <form onSubmit={handleSaveHeaderNav} className="space-y-8 text-left">
      
      {/* SECTION 1: HEADER BRANDING & STYLES */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">1. Header Identity & Stylings</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Control logos, branding tags, sticky layouts, and custom palette color schemes.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Website Name</label>
            <input 
              type="text" 
              required
              value={headerForm.website_name}
              onChange={(e) => handleHeaderInputChange('website_name', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none font-semibold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tagline</label>
            <input 
              type="text" 
              required
              value={headerForm.tagline}
              onChange={(e) => handleHeaderInputChange('tagline', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Website Logo (Initials / Emoji / Image URL)</label>
            <input 
              type="text" 
              required
              value={headerForm.logo}
              onChange={(e) => handleHeaderInputChange('logo', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none font-mono"
            />
            <p className="text-[9px] text-slate-400 leading-none">Supports either 1-2 character initials (e.g. 'RX'), an emoji (e.g. '🩺'), or an image link path.</p>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Header Background Color (HEX)</label>
            <div className="flex space-x-2">
              <input 
                type="color" 
                value={headerForm.header_bg_color || '#ffffff'}
                onChange={(e) => handleHeaderInputChange('header_bg_color', e.target.value)}
                className="h-8 w-12 border border-slate-200 rounded cursor-pointer shrink-0"
              />
              <input 
                type="text" 
                required
                value={headerForm.header_bg_color || ''}
                onChange={(e) => handleHeaderInputChange('header_bg_color', e.target.value)}
                className="w-full px-3 py-1 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Header Link Text Color (HEX)</label>
            <div className="flex space-x-2">
              <input 
                type="color" 
                value={headerForm.header_text_color || '#000000'}
                onChange={(e) => handleHeaderInputChange('header_text_color', e.target.value)}
                className="h-8 w-12 border border-slate-200 rounded cursor-pointer shrink-0"
              />
              <input 
                type="text" 
                required
                value={headerForm.header_text_color || ''}
                onChange={(e) => handleHeaderInputChange('header_text_color', e.target.value)}
                className="w-full px-3 py-1 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Mobile Login Button Text</label>
            <input 
              type="text" 
              required
              value={headerForm.login_button_text}
              onChange={(e) => handleHeaderInputChange('login_button_text', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
            />
          </div>

          <div className="flex items-center space-x-3 pt-3">
            <input 
              type="checkbox" 
              id="sticky_header"
              checked={headerForm.sticky_header}
              onChange={(e) => handleHeaderInputChange('sticky_header', e.target.checked)}
              className="h-4.5 w-4.5 border-slate-300 rounded text-blue-600"
            />
            <label htmlFor="sticky_header" className="text-xs font-bold text-slate-800 cursor-pointer">
              Sticky Header (Floats on scroll)
            </label>
          </div>

          <div className="flex items-center space-x-3 pt-3">
            <input 
              type="checkbox" 
              id="transparent_header"
              checked={headerForm.transparent_header}
              onChange={(e) => handleHeaderInputChange('transparent_header', e.target.checked)}
              className="h-4.5 w-4.5 border-slate-300 rounded text-blue-600"
            />
            <label htmlFor="transparent_header" className="text-xs font-bold text-slate-800 cursor-pointer">
              Transparent Background Style
            </label>
          </div>

          <div className="flex items-center space-x-3 pt-3">
            <input 
              type="checkbox" 
              id="mobile_menu_enabled"
              checked={headerForm.mobile_menu_enabled}
              onChange={(e) => handleHeaderInputChange('mobile_menu_enabled', e.target.checked)}
              className="h-4.5 w-4.5 border-slate-300 rounded text-blue-600"
            />
            <label htmlFor="mobile_menu_enabled" className="text-xs font-bold text-slate-800 cursor-pointer">
              Enable Mobile Side Drawer Navigation
            </label>
          </div>
        </div>
      </div>

      {/* SECTION 2: NAVIGATION MENU BUILDER */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">2. Navigation Menu Items Manager</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Add, reorder, show, hide, and define paths for items inside the primary navbar.</p>
        </div>

        {/* List of links */}
        <div className="space-y-3">
          {navItems.map((item, idx) => (
            <div key={item.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] font-mono font-bold bg-slate-200 px-2 py-0.5 rounded text-slate-700">Order: {item.display_order}</span>
                  <span className="text-xs font-extrabold text-slate-900">{item.name}</span>
                  <input 
                    type="checkbox" 
                    checked={item.enabled}
                    onChange={() => handleNavItemToggle(item.id)}
                    className="h-3.5 w-3.5 border-slate-300 rounded text-blue-600"
                    title="Enable / Disable Link"
                  />
                  <span className="text-[10px] text-slate-400">({item.enabled ? 'Live' : 'Hidden'})</span>
                </div>
                <p className="text-xs text-slate-500 font-mono leading-none">{item.path}</p>
              </div>

              <div className="flex items-center space-x-2 shrink-0 pl-4">
                <button 
                  type="button" 
                  disabled={idx === 0}
                  onClick={() => handleMoveNavItem(idx, 'up')}
                  className="p-1 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40 cursor-pointer text-slate-600"
                  title="Move Up"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button 
                  type="button" 
                  disabled={idx === navItems.length - 1}
                  onClick={() => handleMoveNavItem(idx, 'down')}
                  className="p-1 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40 cursor-pointer text-slate-600"
                  title="Move Down"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button 
                  type="button" 
                  onClick={() => handleDeleteNavItem(item.id)}
                  className="p-1 border border-red-100 bg-red-50 text-red-600 rounded hover:bg-red-100 cursor-pointer"
                  title="Delete Link"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add new link form */}
        <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl p-4 space-y-4">
          <p className="text-xs font-bold text-slate-800">➕ Add New Navbar Navigation Link</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-500 uppercase">Link Name / Title</label>
              <input 
                type="text" 
                placeholder="e.g. Free Guides"
                value={newNavItem.name}
                onChange={(e) => setNewNavItem({ ...newNavItem, name: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-500 uppercase">Redirection Path / Route</label>
              <input 
                type="text" 
                placeholder="e.g. /free-pdfs or /#plans"
                value={newNavItem.path}
                onChange={(e) => setNewNavItem({ ...newNavItem, path: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none font-mono"
              />
            </div>
            <div className="sm:col-span-2 text-right">
              <button
                type="button"
                onClick={handleAddNavItem}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                Add Link Item
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Save Header & Navigation Changes */}
      <button
        type="submit"
        disabled={saving}
        className="w-full flex items-center justify-center space-x-2 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-full text-xs sm:text-sm shadow-md transition duration-200 cursor-pointer disabled:opacity-50"
      >
        <Save className="h-4.5 w-4.5" />
        <span>{saving ? 'Registering Proposed Edits...' : 'Publish / Propose Header & Nav Updates'}</span>
      </button>

    </form>
  );
};
