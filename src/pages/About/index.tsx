import React, { useState, useEffect } from 'react';
import * as LucideIcons from 'lucide-react';
import { dbService } from '../../services/db';
import { AboutPageSettings, WhyChooseCard, StudentBenefitCard } from '../../types';

// Helper to render Lucide icons dynamically from string names
const DynamicIcon: React.FC<{ name: string; className?: string }> = ({ name, className = 'h-5 w-5' }) => {
  const IconComponent = (LucideIcons as any)[name] || LucideIcons.Award;
  return <IconComponent className={className} />;
};

export const About: React.FC = () => {
  const [aboutPage, setAboutPage] = useState<AboutPageSettings | null>(null);
  const [whyChooseCards, setWhyChooseCards] = useState<WhyChooseCard[]>([]);
  const [studentBenefits, setStudentBenefits] = useState<StudentBenefitCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dbService.getAboutPage(),
      dbService.getWhyChooseCards(),
      dbService.getStudentBenefits()
    ]).then(([aboutData, whyChooseData, benefitsData]) => {
      setAboutPage(aboutData);
      setWhyChooseCards(whyChooseData);
      setStudentBenefits(benefitsData);
      setLoading(false);

      // Handle custom SEO meta titles on load
      if (aboutData?.seo?.seo_title) {
        document.title = aboutData.seo.seo_title;
      }
    });
  }, []);

  if (loading || !aboutPage) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <LucideIcons.Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
          <p className="text-sm font-medium text-slate-500 font-sans">Loading About Us content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50">
      {/* Hero Banner Section */}
      {aboutPage.hero_enabled && (
        <section 
          className="relative min-h-[400px] flex items-center justify-center bg-cover bg-center text-white py-20 px-4"
          style={{ backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.85)), url("${aboutPage.hero_bg_image}")` }}
          id="about-hero-section"
        >
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <span className="text-xs font-black uppercase tracking-widest text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-full border border-blue-500/20">
              {aboutPage.hero_subtitle}
            </span>
            <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight leading-none text-white">
              {aboutPage.hero_title}
            </h1>
            <p className="text-sm sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              {aboutPage.hero_description}
            </p>
            {aboutPage.hero_button_text && (
              <a 
                href={aboutPage.hero_button_link}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold uppercase tracking-wider rounded-lg transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                <span>{aboutPage.hero_button_text}</span>
                <LucideIcons.ArrowRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </section>
      )}

      {/* Main Content Wrapper */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 space-y-20">
        
        {/* Company Story & Trust Section */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-16 items-center">
          <div className="space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-800 bg-blue-50 px-3 py-1 rounded">
                {aboutPage.story_subtitle}
              </span>
              <h2 className="text-3xl font-black font-display text-slate-900 leading-tight">
                {aboutPage.story_title}
              </h2>
              {aboutPage.years_active_text && (
                <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-full text-xs font-extrabold shadow-3xs">
                  <span className="text-emerald-500">🏆</span>
                  <span>{aboutPage.years_active_text}</span>
                </div>
              )}
            </div>
            
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
              {aboutPage.story_description}
            </p>

            {/* Founder Profile Badge */}
            {aboutPage.story_founder_name && (
              <div className="flex items-center gap-4 p-4 bg-white border border-slate-100 rounded-2xl shadow-xs">
                {aboutPage.story_founder_image && (
                  <img 
                    src={aboutPage.story_founder_image} 
                    alt={aboutPage.story_founder_name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full object-cover border-2 border-blue-100 shadow-xs" 
                  />
                )}
                <div>
                  <h4 className="font-bold text-slate-900 text-base">{aboutPage.story_founder_name}</h4>
                  <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">{aboutPage.story_founder_designation}</p>
                </div>
              </div>
            )}
          </div>

          {/* Why Choose Card Bento Panel */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden space-y-6">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-xl"></div>
            
            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-black font-display flex items-center space-x-2">
                <span className="text-blue-400">🩺</span>
                <span>Why Choose RX MED VISION?</span>
              </h3>
              <p className="text-xs text-slate-400">Pioneering standard-compliant admissions transparency across India.</p>
            </div>

            <div className="space-y-4">
              {whyChooseCards.filter(c => c.enabled).map((card) => (
                <div key={card.id} className="flex items-start space-x-3.5 bg-white/5 p-4 rounded-xl border border-white/10 hover:border-white/20 transition-all">
                  <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg shrink-0">
                    <DynamicIcon name={card.icon} className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-white text-sm sm:text-base leading-none">{card.title}</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{card.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mission & Vision Bento Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mission */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs hover:shadow-md transition-all space-y-4 flex flex-col justify-between">
            <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center shadow-xs">
              <DynamicIcon name={aboutPage.mission_icon || 'Target'} className="h-6 w-6" />
            </div>
            <div className="space-y-2 mt-4">
              <h3 className="text-xl font-bold font-display text-slate-900">{aboutPage.mission_title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {aboutPage.mission_description}
              </p>
            </div>
          </div>

          {/* Vision */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs hover:shadow-md transition-all space-y-4 flex flex-col justify-between">
            <div className="w-12 h-12 bg-teal-50 text-teal-700 rounded-2xl flex items-center justify-center shadow-xs">
              <DynamicIcon name={aboutPage.vision_icon || 'Eye'} className="h-6 w-6" />
            </div>
            <div className="space-y-2 mt-4">
              <h3 className="text-xl font-bold font-display text-slate-900">{aboutPage.vision_title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {aboutPage.vision_description}
              </p>
            </div>
          </div>
        </section>

        {/* Core Counseling Team Profiles Section */}
        {aboutPage.profiles && aboutPage.profiles.filter(p => p.enabled).length > 0 && (
          <section className="space-y-8">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-3xl font-black font-display text-slate-900">Our Expert Counseling Leaders</h2>
              <p className="text-xs sm:text-sm text-slate-500">Dedicated professionals guiding you at every step of your medical journey.</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 justify-center">
              {aboutPage.profiles.filter(p => p.enabled).sort((a, b) => a.display_order - b.display_order).map((p) => (
                <div key={p.id} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all text-center space-y-4 flex flex-col items-center justify-between">
                  <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-blue-50 shadow-md">
                    <img 
                      src={p.image} 
                      alt={p.name} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-slate-900 text-lg leading-tight">{p.name}</h4>
                    <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">{p.designation}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Core Student Benefits Cards */}
        <section className="space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black font-display text-slate-900">Ultimate Student Benefits</h2>
            <p className="text-xs sm:text-sm text-slate-500">Every plan we offer targets complete peace of mind during selection rounds.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {studentBenefits.map((b) => (
              <div key={b.id} className="bg-white hover:bg-slate-50/50 border border-slate-100 rounded-2xl p-6 shadow-xs hover:shadow-sm transition-all space-y-4">
                <div className="w-10 h-10 bg-blue-50 rounded-xl shadow-2xs border border-blue-100/50 flex items-center justify-center text-blue-600">
                  <DynamicIcon name={b.icon} className="h-5 w-5" />
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold font-display text-slate-900 text-sm sm:text-base">{b.title}</h4>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">{b.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Policies & Terms Subsection (Privacy, Refund, Terms) */}
        <section className="border-t border-slate-100 pt-16 space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black font-display text-slate-900">Policies & Terms</h2>
            <p className="text-xs sm:text-sm text-slate-500">Read our guidelines regarding data safety, refunds, and admissions rules.</p>
          </div>

          <div className="space-y-6">
            {/* Privacy Policy */}
            <div id="privacy" className="bg-white border border-slate-150 rounded-2xl p-6 sm:p-8 shadow-xs space-y-3 scroll-mt-24">
              <div className="flex items-center space-x-2 text-blue-800">
                <LucideIcons.Shield className="h-5 w-5" />
                <h3 className="font-bold font-display text-slate-900 text-sm sm:text-base">Privacy Policy</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {aboutPage.privacy_policy}
              </p>
            </div>

            {/* Refund Policy */}
            <div id="refund" className="bg-white border border-slate-150 rounded-2xl p-6 sm:p-8 shadow-xs space-y-3 scroll-mt-24">
              <div className="flex items-center space-x-2 text-teal-800">
                <LucideIcons.RefreshCw className="h-5 w-5" />
                <h3 className="font-bold font-display text-slate-900 text-sm sm:text-base">Refund & Cancellation Policy</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {aboutPage.refund_policy}
              </p>
            </div>

            {/* Terms */}
            <div id="terms" className="bg-white border border-slate-150 rounded-2xl p-6 sm:p-8 shadow-xs space-y-3 scroll-mt-24">
              <div className="flex items-center space-x-2 text-slate-800">
                <LucideIcons.FileText className="h-5 w-5" />
                <h3 className="font-bold font-display text-slate-900 text-sm sm:text-base">Terms of Service</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {aboutPage.terms_conditions}
              </p>
            </div>
          </div>
        </section>

        {/* Dynamic CTA Box */}
        {aboutPage.cta_enabled && (
          <section 
            className="rounded-3xl overflow-hidden shadow-lg border border-slate-200 text-white py-16 px-6 relative bg-cover bg-center"
            style={{ backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.85), rgba(15, 23, 42, 0.9)), url("${aboutPage.cta_bg_image}")` }}
            id="about-cta-section"
          >
            <div className="absolute top-0 right-0 w-60 h-60 bg-blue-500/10 rounded-full blur-2xl"></div>
            <div className="max-w-2xl mx-auto text-center space-y-6 relative z-10">
              <h3 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">{aboutPage.cta_heading}</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl mx-auto">{aboutPage.cta_description}</p>
              
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                {aboutPage.cta_enquiry_button_text && (
                  <a 
                    href="/contact"
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm hover:shadow transition-all"
                  >
                    {aboutPage.cta_enquiry_button_text}
                  </a>
                )}
                {aboutPage.cta_whatsapp_button_text && (
                  <a 
                    href="https://wa.me/918722197924"
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm hover:shadow flex items-center gap-2 transition-all"
                  >
                    <span>💬</span>
                    <span>{aboutPage.cta_whatsapp_button_text}</span>
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

      </div>
    </div>
  );
};
