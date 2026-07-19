import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, ArrowUp, ArrowDown, HelpCircle, Eye, Edit2, Check, X } from 'lucide-react';
import { dbService } from '../../../services/db';
import { AboutPageSettings, WhyChooseCard, StudentBenefitCard } from '../../../types';

interface AboutUsCMSProps {
  user: any;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export const AboutUsCMS: React.FC<AboutUsCMSProps> = ({ user, onSuccess, onError }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // States
  const [aboutPage, setAboutPage] = useState<AboutPageSettings | null>(null);
  const [whyChooseCards, setWhyChooseCards] = useState<WhyChooseCard[]>([]);
  const [studentBenefits, setStudentBenefits] = useState<StudentBenefitCard[]>([]);

  // Local state copy for edits
  const [formData, setFormData] = useState<AboutPageSettings | null>(null);

  // For Adding Card Modals/Forms
  const [newWhyCard, setNewWhyCard] = useState({ title: '', description: '', icon: 'Award', enabled: true });
  const [newBenefitCard, setNewBenefitCard] = useState({ title: '', description: '', icon: 'BookOpen', enabled: true });
  const [newProfile, setNewProfile] = useState({ name: '', designation: '', image: '', enabled: true });
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [editProfileData, setEditProfileData] = useState({ name: '', designation: '', image: '', enabled: true });

  const handleStartEditProfile = (p: any) => {
    setEditingProfileId(p.id);
    setEditProfileData({
      name: p.name,
      designation: p.designation,
      image: p.image,
      enabled: p.enabled
    });
  };

  const handleSaveEditProfile = (id: string) => {
    if (!editProfileData.name || !editProfileData.designation || !editProfileData.image) {
      alert('Please fill out all profile fields (Name, Designation, Image URL)');
      return;
    }
    const updatedProfiles = (formData?.profiles || []).map(p => 
      p.id === id ? { ...p, ...editProfileData } : p
    );
    setFormData({
      ...formData!,
      profiles: updatedProfiles
    });
    setEditingProfileId(null);
  };

  const handleCancelEditProfile = () => {
    setEditingProfileId(null);
  };

  const handleAddProfile = () => {
    if (!newProfile.name || !newProfile.designation || !newProfile.image) {
      alert('Please fill out all profile fields (Name, Designation, Image URL)');
      return;
    }
    const updatedProfiles = [...(formData?.profiles || [])];
    const profile = {
      id: 'prof_' + Date.now(),
      name: newProfile.name,
      designation: newProfile.designation,
      image: newProfile.image,
      enabled: newProfile.enabled,
      display_order: updatedProfiles.length + 1
    };
    const newFormData = {
      ...formData!,
      profiles: [...updatedProfiles, profile]
    };
    setFormData(newFormData);
    setNewProfile({ name: '', designation: '', image: '', enabled: true });
  };

  const handleToggleProfileEnabled = (id: string) => {
    const updatedProfiles = (formData?.profiles || []).map(p => 
      p.id === id ? { ...p, enabled: !p.enabled } : p
    );
    setFormData({
      ...formData!,
      profiles: updatedProfiles
    });
  };

  const handleDeleteProfile = (id: string) => {
    const updatedProfiles = (formData?.profiles || [])
      .filter(p => p.id !== id)
      .map((p, idx) => ({ ...p, display_order: idx + 1 }));
    setFormData({
      ...formData!,
      profiles: updatedProfiles
    });
  };

  const handleMoveProfile = (index: number, direction: 'up' | 'down') => {
    const updatedProfiles = [...(formData?.profiles || [])];
    if (direction === 'up' && index > 0) {
      const temp = updatedProfiles[index];
      updatedProfiles[index] = updatedProfiles[index - 1];
      updatedProfiles[index - 1] = temp;
    } else if (direction === 'down' && index < updatedProfiles.length - 1) {
      const temp = updatedProfiles[index];
      updatedProfiles[index] = updatedProfiles[index + 1];
      updatedProfiles[index + 1] = temp;
    }
    updatedProfiles.forEach((p, idx) => { p.display_order = idx + 1; });
    setFormData({
      ...formData!,
      profiles: updatedProfiles
    });
  };

  const loadAboutData = async () => {
    try {
      const [page, why, benefits] = await Promise.all([
        dbService.getAboutPage(),
        dbService.getWhyChooseCards(),
        dbService.getStudentBenefits()
      ]);
      setAboutPage(page);
      setFormData(page);
      setWhyChooseCards(why);
      setStudentBenefits(benefits);
    } catch (err: any) {
      onError('Failed to load About Us CMS data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAboutData();
  }, []);

  const handleInputChange = (field: keyof AboutPageSettings, value: any) => {
    if (!formData) return;
    setFormData({
      ...formData,
      [field]: value
    });
  };

  const handleSeoChange = (field: string, value: any) => {
    if (!formData) return;
    setFormData({
      ...formData,
      seo: {
        ...formData.seo,
        [field]: value
      }
    });
  };

  // Why Choose Cards Action Handlers
  const handleAddWhyChoose = () => {
    if (!newWhyCard.title || !newWhyCard.description) {
      alert('Please fill out Title and Description');
      return;
    }
    const card: WhyChooseCard = {
      id: 'wc-' + Date.now(),
      title: newWhyCard.title,
      description: newWhyCard.description,
      icon: newWhyCard.icon,
      display_order: whyChooseCards.length + 1,
      enabled: newWhyCard.enabled
    };
    setWhyChooseCards([...whyChooseCards, card]);
    setNewWhyCard({ title: '', description: '', icon: 'Award', enabled: true });
  };

  const handleDeleteWhyChoose = (id: string) => {
    const updated = whyChooseCards.filter(c => c.id !== id).map((c, idx) => ({ ...c, display_order: idx + 1 }));
    setWhyChooseCards(updated);
  };

  const handleMoveWhyChoose = (index: number, direction: 'up' | 'down') => {
    const updated = [...whyChooseCards];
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
    setWhyChooseCards(updated);
  };

  // Student Benefits Cards Action Handlers
  const handleAddBenefit = () => {
    if (!newBenefitCard.title || !newBenefitCard.description) {
      alert('Please fill out Title and Description');
      return;
    }
    const card: StudentBenefitCard = {
      id: 'sb-' + Date.now(),
      title: newBenefitCard.title,
      description: newBenefitCard.description,
      icon: newBenefitCard.icon,
      display_order: studentBenefits.length + 1,
      enabled: newBenefitCard.enabled
    };
    setStudentBenefits([...studentBenefits, card]);
    setNewBenefitCard({ title: '', description: '', icon: 'BookOpen', enabled: true });
  };

  const handleDeleteBenefit = (id: string) => {
    const updated = studentBenefits.filter(c => c.id !== id).map((c, idx) => ({ ...c, display_order: idx + 1 }));
    setStudentBenefits(updated);
  };

  const handleMoveBenefit = (index: number, direction: 'up' | 'down') => {
    const updated = [...studentBenefits];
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
    setStudentBenefits(updated);
  };

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;

    setSaving(true);
    try {
      // 1. Propose or Apply About Page Settings
      const resPage = await dbService.proposeOrApplyUpdate(
        'about_page',
        'Update About Us Page Sections Content & SEO',
        aboutPage,
        formData,
        user,
        () => dbService.updateAboutPage(formData)
      );

      // 2. Propose or Apply Why Choose Cards
      const resWhy = await dbService.proposeOrApplyUpdate(
        'about_page',
        'Reorder / Modify Why Choose RX MED VISION Matrix',
        whyChooseCards,
        whyChooseCards,
        user,
        () => dbService.updateWhyChooseCards(whyChooseCards)
      );

      // 3. Propose or Apply Student Benefits Cards
      const resBenefits = await dbService.proposeOrApplyUpdate(
        'about_page',
        'Reorder / Modify Student Benefit Cards Matrix',
        studentBenefits,
        studentBenefits,
        user,
        () => dbService.updateStudentBenefits(studentBenefits)
      );

      if (
        resPage.status === 'pending_approval' ||
        resWhy.status === 'pending_approval' ||
        resBenefits.status === 'pending_approval'
      ) {
        onSuccess('Your edits have been filed as Draft review proposals for Super Admin approval!');
      } else {
        onSuccess('About Us Page configurations successfully updated on live database caches!');
      }
      loadAboutData();
    } catch (err: any) {
      onError(err.message || 'Error applying updates.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !formData) {
    return <div className="py-12 text-center text-slate-500 font-bold font-sans">Syncing About Us CMS modules...</div>;
  }

  return (
    <form onSubmit={handleSaveAbout} className="space-y-8 text-left">
      
      {/* SECTION 1: HERO SECTION */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">1. Hero Header Banner</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Edit main title, background image URL, and description of the About page.</p>
          </div>
          <div className="flex items-center space-x-2">
            <input 
              type="checkbox" 
              id="hero_enabled"
              checked={formData.hero_enabled}
              onChange={(e) => handleInputChange('hero_enabled', e.target.checked)}
              className="h-4 w-4 border-slate-300 rounded text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="hero_enabled" className="text-xs font-bold text-slate-700">Section Enabled</label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hero Title</label>
            <input 
              type="text" 
              required
              value={formData.hero_title}
              onChange={(e) => handleInputChange('hero_title', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hero Subtitle</label>
            <input 
              type="text" 
              required
              value={formData.hero_subtitle}
              onChange={(e) => handleInputChange('hero_subtitle', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hero Background Image URL</label>
            <input 
              type="text" 
              required
              value={formData.hero_bg_image}
              onChange={(e) => handleInputChange('hero_bg_image', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-mono"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hero Description</label>
            <textarea 
              rows={3}
              required
              value={formData.hero_description}
              onChange={(e) => handleInputChange('hero_description', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 resize-none leading-relaxed"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CTA Button Text</label>
            <input 
              type="text" 
              required
              value={formData.hero_button_text}
              onChange={(e) => handleInputChange('hero_button_text', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CTA Button Link</label>
            <input 
              type="text" 
              required
              value={formData.hero_button_link}
              onChange={(e) => handleInputChange('hero_button_link', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: COMPANY STORY */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">2. Company Story & Founder Spotlight</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Provide detailed background history and founder designation characteristics.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Story Section Title</label>
            <input 
              type="text" 
              required
              value={formData.story_title}
              onChange={(e) => handleInputChange('story_title', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Story Section Subtitle</label>
            <input 
              type="text" 
              required
              value={formData.story_subtitle}
              onChange={(e) => handleInputChange('story_subtitle', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Main Description Story Text</label>
            <textarea 
              rows={4}
              required
              value={formData.story_description}
              onChange={(e) => handleInputChange('story_description', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 resize-none leading-relaxed"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Company Image URL (Optional)</label>
            <input 
              type="text" 
              value={formData.story_company_image || ''}
              onChange={(e) => handleInputChange('story_company_image', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-mono"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Years Active / Years of Experience Text</label>
            <input 
              type="text" 
              value={formData.years_active_text || ''}
              onChange={(e) => handleInputChange('years_active_text', e.target.value)}
              placeholder="e.g. Started from last 2+ years"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>
        </div>
      </div>

      {/* SECTION 3: WHY CHOOSE CARDS */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">3. Why Choose Us Card Matrix</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Manage custom visual feature blocks displaying our primary value propositions.</p>
        </div>

        {/* Existing Why Cards */}
        <div className="space-y-3">
          {whyChooseCards.map((card, idx) => (
            <div key={card.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] font-mono font-bold bg-slate-200 px-2 py-0.5 rounded text-slate-700">Order: {card.display_order}</span>
                  <span className="text-xs font-extrabold text-slate-900">{card.title}</span>
                  <span className="text-[9px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">{card.icon}</span>
                </div>
                <p className="text-xs text-slate-500 leading-normal">{card.description}</p>
              </div>

              <div className="flex items-center space-x-2 shrink-0 pl-4">
                <button 
                  type="button" 
                  disabled={idx === 0}
                  onClick={() => handleMoveWhyChoose(idx, 'up')}
                  className="p-1 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40 cursor-pointer text-slate-600"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button 
                  type="button" 
                  disabled={idx === whyChooseCards.length - 1}
                  onClick={() => handleMoveWhyChoose(idx, 'down')}
                  className="p-1 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40 cursor-pointer text-slate-600"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button 
                  type="button" 
                  onClick={() => handleDeleteWhyChoose(card.id)}
                  className="p-1 border border-red-100 bg-red-50 text-red-600 rounded hover:bg-red-100 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Form to Add New Why Card */}
        <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl p-4 space-y-4">
          <p className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
            <span>➕</span>
            <span>Add New Why Choose Card</span>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-500 uppercase">Card Title</label>
              <input 
                type="text" 
                placeholder="e.g. Authorized Counselling Templates"
                value={newWhyCard.title}
                onChange={(e) => setNewWhyCard({ ...newWhyCard, title: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-600 font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-500 uppercase">Lucide Icon String</label>
              <input 
                type="text" 
                placeholder="Award / Heart / Star / ShieldCheck"
                value={newWhyCard.icon}
                onChange={(e) => setNewWhyCard({ ...newWhyCard, icon: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-600 font-mono"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[9px] font-bold text-slate-500 uppercase">Card Description</label>
              <input 
                type="text" 
                placeholder="Describe this value proposition in simple clear student-facing copy"
                value={newWhyCard.description}
                onChange={(e) => setNewWhyCard({ ...newWhyCard, description: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="sm:col-span-2 text-right">
              <button
                type="button"
                onClick={handleAddWhyChoose}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                Add Card to Matrix
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: MISSION & VISION */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">4. Core Mission & Vision Targets</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Customize core values and organizational priorities of RX MED VISION.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Mission Title */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Mission Section Title</label>
            <input 
              type="text" 
              required
              value={formData.mission_title}
              onChange={(e) => handleInputChange('mission_title', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>

          {/* Mission Icon */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Mission Lucide Icon</label>
            <input 
              type="text" 
              required
              value={formData.mission_icon}
              onChange={(e) => handleInputChange('mission_icon', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-mono"
            />
          </div>

          {/* Mission Desc */}
          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Mission Statement Description</label>
            <textarea 
              rows={2}
              required
              value={formData.mission_description}
              onChange={(e) => handleInputChange('mission_description', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 resize-none leading-relaxed"
            />
          </div>

          {/* Vision Title */}
          <div className="space-y-1 col-span-1 pt-4 border-t border-slate-100">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Vision Section Title</label>
            <input 
              type="text" 
              required
              value={formData.vision_title}
              onChange={(e) => handleInputChange('vision_title', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>

          {/* Vision Icon */}
          <div className="space-y-1 col-span-1 pt-4 border-t border-slate-100">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Vision Lucide Icon</label>
            <input 
              type="text" 
              required
              value={formData.vision_icon}
              onChange={(e) => handleInputChange('vision_icon', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-mono"
            />
          </div>

          {/* Vision Desc */}
          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Vision Statement Description</label>
            <textarea 
              rows={2}
              required
              value={formData.vision_description}
              onChange={(e) => handleInputChange('vision_description', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 resize-none leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* SECTION 5: STUDENT BENEFITS CARDS */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">5. Student Strategic Benefits Cards</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Manage key visual cards shown in the dynamic Student Benefits block.</p>
        </div>

        {/* Existing Benefits Cards */}
        <div className="space-y-3">
          {studentBenefits.map((card, idx) => (
            <div key={card.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] font-mono font-bold bg-slate-200 px-2 py-0.5 rounded text-slate-700">Order: {card.display_order}</span>
                  <span className="text-xs font-extrabold text-slate-900">{card.title}</span>
                  <span className="text-[9px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">{card.icon}</span>
                </div>
                <p className="text-xs text-slate-500 leading-normal">{card.description}</p>
              </div>

              <div className="flex items-center space-x-2 shrink-0 pl-4">
                <button 
                  type="button" 
                  disabled={idx === 0}
                  onClick={() => handleMoveBenefit(idx, 'up')}
                  className="p-1 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40 cursor-pointer text-slate-600"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button 
                  type="button" 
                  disabled={idx === studentBenefits.length - 1}
                  onClick={() => handleMoveBenefit(idx, 'down')}
                  className="p-1 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40 cursor-pointer text-slate-600"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button 
                  type="button" 
                  onClick={() => handleDeleteBenefit(card.id)}
                  className="p-1 border border-red-100 bg-red-50 text-red-600 rounded hover:bg-red-100 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Form to Add New Benefit Card */}
        <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl p-4 space-y-4">
          <p className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
            <span>➕</span>
            <span>Add New Student Benefit Card</span>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-500 uppercase">Card Title</label>
              <input 
                type="text" 
                placeholder="e.g. Master Category Cutoff Matrix"
                value={newBenefitCard.title}
                onChange={(e) => setNewBenefitCard({ ...newBenefitCard, title: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-600 font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-500 uppercase">Lucide Icon String</label>
              <input 
                type="text" 
                placeholder="CheckCircle / Sparkles / BookOpen"
                value={newBenefitCard.icon}
                onChange={(e) => setNewBenefitCard({ ...newBenefitCard, icon: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-600 font-mono"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[9px] font-bold text-slate-500 uppercase">Card Description</label>
              <input 
                type="text" 
                placeholder="Brief summary explaining this critical benefit"
                value={newBenefitCard.description}
                onChange={(e) => setNewBenefitCard({ ...newBenefitCard, description: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="sm:col-span-2 text-right">
              <button
                type="button"
                onClick={handleAddBenefit}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                Add Card to Matrix
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 5.5: CORE TEAM PROFILES */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">5.5 Core Team & Counselor Profiles</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Manage individual counselor profiles and toggle their visibility on the About Us page.</p>
          </div>
        </div>

        {/* Profiles List */}
        <div className="space-y-4">
          {(formData.profiles || []).sort((a, b) => a.display_order - b.display_order).map((profile, idx) => {
            if (editingProfileId === profile.id) {
              return (
                <div key={profile.id} className="p-4 rounded-2xl border bg-blue-50/50 border-blue-200 text-left space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                    <span className="text-xs font-black text-blue-900 uppercase tracking-wider flex items-center gap-1">
                      <Edit2 className="h-3 w-3" /> Edit Counselor Profile
                    </span>
                    <button
                      type="button"
                      onClick={handleCancelEditProfile}
                      className="text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Profile Name</label>
                      <input 
                        type="text" 
                        value={editProfileData.name}
                        onChange={(e) => setEditProfileData({ ...editProfileData, name: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-600 font-semibold text-slate-900"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Designation</label>
                      <input 
                        type="text" 
                        value={editProfileData.designation}
                        onChange={(e) => setEditProfileData({ ...editProfileData, designation: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-600 text-slate-700"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Photo / Avatar URL</label>
                      <input 
                        type="text" 
                        value={editProfileData.image}
                        onChange={(e) => setEditProfileData({ ...editProfileData, image: e.target.value })}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-600 font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={handleCancelEditProfile}
                      className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-bold bg-white text-slate-700 hover:bg-slate-50 cursor-pointer flex items-center gap-1"
                    >
                      <X className="h-3 w-3" /> Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveEditProfile(profile.id)}
                      className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 cursor-pointer flex items-center gap-1"
                    >
                      <Check className="h-3 w-3" /> Save Changes
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div key={profile.id} className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 transition-all ${profile.enabled ? 'bg-slate-50 border-slate-200' : 'bg-slate-50/40 border-slate-200/50 opacity-60'}`}>
                <div className="flex items-center gap-3.5 w-full sm:w-auto">
                  <img 
                    src={profile.image} 
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover border border-slate-200 shadow-3xs shrink-0"
                  />
                  <div className="space-y-0.5 text-left">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-slate-900">{profile.name}</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${profile.enabled ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-100 text-slate-500 border border-slate-200'}`}>
                        {profile.enabled ? 'Visible' : 'Disabled'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-semibold">{profile.designation}</p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 shrink-0 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handleStartEditProfile(profile)}
                    className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-blue-600 cursor-pointer flex items-center gap-1 text-xs font-bold"
                    title="Edit Profile"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleProfileEnabled(profile.id)}
                    className={`p-1.5 border rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${profile.enabled ? 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700' : 'bg-blue-50 border-blue-100 hover:bg-blue-100 text-blue-700'}`}
                    title={profile.enabled ? "Disable Profile" : "Enable Profile"}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{profile.enabled ? 'Disable' : 'Enable'}</span>
                  </button>
                  
                  <button 
                    type="button" 
                    disabled={idx === 0}
                    onClick={() => handleMoveProfile(idx, 'up')}
                    className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer text-slate-600"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button 
                    type="button" 
                    disabled={idx === (formData.profiles || []).length - 1}
                    onClick={() => handleMoveProfile(idx, 'down')}
                    className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer text-slate-600"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleDeleteProfile(profile.id)}
                    className="p-1.5 border border-red-100 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Add New Profile Subform */}
          <div className="border border-dashed border-slate-200 rounded-2xl p-4 bg-slate-50/30 space-y-4 text-left">
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Add New Coordinator Profile</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-500 uppercase">Profile Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Dr. Ravi Patil"
                  value={newProfile.name}
                  onChange={(e) => setNewProfile({ ...newProfile, name: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-600"
                />
              </div>
              
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-500 uppercase">Designation</label>
                <input 
                  type="text" 
                  placeholder="e.g. Senior Counsellor"
                  value={newProfile.designation}
                  onChange={(e) => setNewProfile({ ...newProfile, designation: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-500 uppercase">Photo / Avatar URL</label>
                <input 
                  type="text" 
                  placeholder="https://..."
                  value={newProfile.image}
                  onChange={(e) => setNewProfile({ ...newProfile, image: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-600 font-mono"
                />
              </div>
            </div>

            <div className="text-right">
              <button
                type="button"
                onClick={handleAddProfile}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                Add Profile
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 6: INSTITUTIONAL POLICIES */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">6. Corporate & Legal Verification Policies</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Edit full policy texts that are displayed dynamically across client layouts.</p>
        </div>

        <div className="space-y-5">
          {/* Terms & Conditions */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Terms & Conditions Agreement</label>
            <textarea 
              rows={4}
              required
              value={formData.terms_conditions}
              onChange={(e) => handleInputChange('terms_conditions', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 leading-relaxed font-mono"
            />
          </div>

          {/* Refund policy */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Refund & Cancellation Policies</label>
            <textarea 
              rows={4}
              required
              value={formData.refund_policy}
              onChange={(e) => handleInputChange('refund_policy', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 leading-relaxed font-mono"
            />
          </div>

          {/* Privacy Policy */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Data Privacy Policies</label>
            <textarea 
              rows={4}
              required
              value={formData.privacy_policy}
              onChange={(e) => handleInputChange('privacy_policy', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 leading-relaxed font-mono"
            />
          </div>
        </div>
      </div>

      {/* SECTION 7: CALL TO ACTION (CTA) */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">7. CTA Banner Section</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Configure landing CTAs to motivate direct WhatsApp/email interactions.</p>
          </div>
          <div className="flex items-center space-x-2">
            <input 
              type="checkbox" 
              id="cta_enabled"
              checked={formData.cta_enabled}
              onChange={(e) => handleInputChange('cta_enabled', e.target.checked)}
              className="h-4 w-4 border-slate-300 rounded text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="cta_enabled" className="text-xs font-bold text-slate-700">Section Enabled</label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CTA Banner Title</label>
            <input 
              type="text" 
              required
              value={formData.cta_heading}
              onChange={(e) => handleInputChange('cta_heading', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CTA Description Text</label>
            <textarea 
              rows={2}
              required
              value={formData.cta_description}
              onChange={(e) => handleInputChange('cta_description', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 resize-none leading-relaxed"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CTA Button Colors Style</label>
            <input 
              type="text" 
              required
              value={formData.cta_button_colors}
              onChange={(e) => handleInputChange('cta_button_colors', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CTA Background Image URL</label>
            <input 
              type="text" 
              required
              value={formData.cta_bg_image}
              onChange={(e) => handleInputChange('cta_bg_image', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Counseling Enquiry Button Text</label>
            <input 
              type="text" 
              required
              value={formData.cta_enquiry_button_text}
              onChange={(e) => handleInputChange('cta_enquiry_button_text', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">WhatsApp Button Text</label>
            <input 
              type="text" 
              required
              value={formData.cta_whatsapp_button_text}
              onChange={(e) => handleInputChange('cta_whatsapp_button_text', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* SECTION 8: SEO METADATA */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">8. SEO & Open Graph Tags</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Fine-tune metadata parameters to raise Google ranking index performance.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">SEO Title Tag</label>
            <input 
              type="text" 
              required
              value={formData.seo?.seo_title || ''}
              onChange={(e) => handleSeoChange('seo_title', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">SEO Keywords</label>
            <input 
              type="text" 
              required
              value={formData.seo?.keywords || ''}
              onChange={(e) => handleSeoChange('keywords', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">SEO Meta Description</label>
            <textarea 
              rows={2}
              required
              value={formData.seo?.meta_description || ''}
              onChange={(e) => handleSeoChange('meta_description', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Canonical URL Link</label>
            <input 
              type="text" 
              required
              value={formData.seo?.canonical_url || ''}
              onChange={(e) => handleSeoChange('canonical_url', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Open Graph Image (Social Cover)</label>
            <input 
              type="text" 
              required
              value={formData.seo?.og_image || ''}
              onChange={(e) => handleSeoChange('og_image', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:border-blue-600 font-mono"
            />
          </div>
        </div>
      </div>

      {/* Form Submit Button */}
      <button
        type="submit"
        disabled={saving}
        className="w-full flex items-center justify-center space-x-2 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-full text-xs sm:text-sm shadow-md transition duration-200 cursor-pointer disabled:opacity-50"
      >
        <Save className="h-4.5 w-4.5" />
        <span>{saving ? 'Registering Proposed Edits...' : 'Publish / Propose About Us Updates'}</span>
      </button>

    </form>
  );
};
