import React, { useState, useEffect } from 'react';
import * as LucideIcons from 'lucide-react';
import { dbService } from '../../services/db';
import { ContactPageSettings, ContactCard, ContactFormSettings } from '../../types';

// Helper to render Lucide icons dynamically from string names
const DynamicIcon: React.FC<{ name: string; className?: string }> = ({ name, className = 'h-5 w-5' }) => {
  const IconComponent = (LucideIcons as any)[name] || LucideIcons.Phone;
  return <IconComponent className={className} />;
};

export const Contact: React.FC = () => {
  const [contactPage, setContactPage] = useState<ContactPageSettings | null>(null);
  const [contactCards, setContactCards] = useState<ContactCard[]>([]);
  const [formSettings, setFormSettings] = useState<ContactFormSettings | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    Promise.all([
      dbService.getContactPage(),
      dbService.getContactCards(),
      dbService.getContactFormSettings()
    ]).then(([pageData, cardsData, formConfig]) => {
      setContactPage(pageData);
      setContactCards(cardsData);
      setFormSettings(formConfig);
      setLoading(false);

      if (pageData?.seo?.seo_title) {
        document.title = pageData.seo.seo_title;
      }
    });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formSettings) return;

    // Build dynamic validation based on settings
    if (formSettings.name_enabled && formSettings.name_required && !formData.name.trim()) {
      return setError(`Please enter your ${formSettings.name_label || 'Full Name'}`);
    }
    if (formSettings.phone_enabled && formSettings.phone_required && !formData.phone.trim()) {
      return setError(`Please enter your ${formSettings.phone_label || 'Phone Number'}`);
    }
    if (formSettings.email_enabled && formSettings.email_required && !formData.email.trim()) {
      return setError(`Please enter your ${formSettings.email_label || 'Email Address'}`);
    }
    if (formSettings.message_enabled && formSettings.message_required && !formData.message.trim()) {
      return setError(`Please write your ${formSettings.message_label || 'Message'}`);
    }

    setSubmitting(true);

    try {
      await dbService.createContact({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message
      });

      setSuccess(true);
      setSubmitting(false);
      setFormData({ name: '', email: '', phone: '', message: '' });
    } catch (err: any) {
      setError(err.message || formSettings.failure_message || 'Something went wrong while submitting your query.');
      setSubmitting(false);
    }
  };

  if (loading || !contactPage || !formSettings) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <LucideIcons.Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
          <p className="text-sm font-medium text-slate-500 font-sans">Loading Contact page...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50">
      {/* Hero Banner Section */}
      <section 
        className="relative min-h-[350px] flex items-center justify-center bg-cover bg-center text-white py-16 px-4"
        style={{ backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.85)), url("${contactPage.hero_bg_image}")` }}
        id="contact-hero-section"
      >
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <span className="text-xs font-black uppercase tracking-widest text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-full border border-blue-500/20">
            {contactPage.hero_subtitle}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-white leading-tight">
            {contactPage.hero_title}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            {contactPage.hero_description}
          </p>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 space-y-16">
        
        {/* Dynamic Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-12 items-start">
          
          {/* Left Column: Coordinates & Information Cards */}
          <div className="md:col-span-5 space-y-6">
            <div className="bg-slate-900 text-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 border border-slate-800 shadow-md">
              <h3 className="text-white text-lg font-bold font-display">{contactPage.coordinator_name}</h3>
              
              <ul className="space-y-5">
                <li className="flex items-start space-x-3.5 text-xs sm:text-sm">
                  <LucideIcons.Phone className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-slate-400 text-xs">Call / Hotline Support</p>
                    <a href={`tel:${contactPage.coordinator_phone}`} className="text-white hover:text-blue-400 font-bold transition">
                      {contactPage.coordinator_phone}
                    </a>
                  </div>
                </li>

                <li className="flex items-start space-x-3.5 text-xs sm:text-sm">
                  <LucideIcons.Mail className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-slate-400 text-xs">Email Desk</p>
                    <a href={`mailto:${contactPage.coordinator_email}`} className="text-white hover:text-teal-400 font-bold transition">
                      {contactPage.coordinator_email}
                    </a>
                  </div>
                </li>

                <li className="flex items-start space-x-3.5 text-xs sm:text-sm">
                  <LucideIcons.MapPin className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-slate-400 text-xs">Consultation Hub / Address</p>
                    <p className="text-slate-300 font-bold">{contactPage.office_address}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{contactPage.consultation_hub}</p>
                  </div>
                </li>
              </ul>

              <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-400 leading-relaxed">
                🕒 Coordinator Working Window: <strong className="text-white">{contactPage.office_timing}</strong>
              </div>
            </div>

            {/* Quick Links Contact Cards */}
            <div className="grid grid-cols-2 gap-4">
              {contactCards.map((card) => (
                <a 
                  key={card.id}
                  href={card.link}
                  target={card.link.startsWith('http') ? '_blank' : '_self'}
                  rel="noreferrer"
                  className="p-4 bg-white border border-slate-100 rounded-2xl flex flex-col justify-between hover:border-blue-200 hover:shadow-xs transition-all space-y-3 group"
                >
                  <div className="w-9 h-9 bg-slate-50 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-600 rounded-xl flex items-center justify-center transition-all">
                    <DynamicIcon name={card.icon} className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm leading-tight">{card.title}</h4>
                    <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5 leading-tight">{card.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Right Column: Custom Submission Form */}
          <div className="md:col-span-7">
            {success ? (
              <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 sm:p-8 text-center space-y-4">
                <div className="mx-auto w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 text-2xl font-bold">
                  ✓
                </div>
                <h3 className="text-xl font-bold font-display text-emerald-800">Enquiry Logged!</h3>
                <p className="text-xs sm:text-sm text-emerald-700 leading-relaxed max-w-sm mx-auto">
                  {formSettings.success_message}
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer transition-all"
                >
                  Submit Another Query
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-lg font-bold font-display text-slate-900">Send an Online Enquiry</h3>
                  <p className="text-xs text-slate-500 mt-0.5">We respond to every genuine student query.</p>
                </div>

                {error && (
                  <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 text-xs text-rose-700 font-medium">
                    ⚠️ {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Full Name */}
                    {formSettings.name_enabled && (
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600">
                          {formSettings.name_label} {formSettings.name_required && '*'}
                        </label>
                        <input
                          type="text"
                          name="name"
                          required={formSettings.name_required}
                          placeholder={formSettings.name_placeholder}
                          value={formData.name}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:outline-none focus:border-blue-600 transition-all"
                        />
                      </div>
                    )}

                    {/* Phone */}
                    {formSettings.phone_enabled && (
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600">
                          {formSettings.phone_label} {formSettings.phone_required && '*'}
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          required={formSettings.phone_required}
                          placeholder={formSettings.phone_placeholder}
                          value={formData.phone}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:outline-none focus:border-blue-600 transition-all"
                        />
                      </div>
                    )}
                  </div>

                  {/* Email */}
                  {formSettings.email_enabled && (
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">
                        {formSettings.email_label} {formSettings.email_required && '*'}
                      </label>
                      <input
                        type="email"
                        name="email"
                        required={formSettings.email_required}
                        placeholder={formSettings.email_placeholder}
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:outline-none focus:border-blue-600 transition-all"
                      />
                    </div>
                  )}

                  {/* Message */}
                  {formSettings.message_enabled && (
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">
                        {formSettings.message_label} {formSettings.message_required && '*'}
                      </label>
                      <textarea
                        name="message"
                        rows={4}
                        required={formSettings.message_required}
                        placeholder={formSettings.message_placeholder}
                        value={formData.message}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:outline-none focus:border-blue-600 resize-none transition-all"
                      ></textarea>
                    </div>
                  )}
                </div>

                {formSettings.privacy_consent_enabled && formSettings.privacy_consent_label && (
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-start space-x-2.5 text-[11px] text-blue-800 font-medium leading-relaxed">
                    <LucideIcons.ShieldCheck className="h-4.5 w-4.5 text-blue-600 shrink-0 mt-0.5" />
                    <p>{formSettings.privacy_consent_label}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center space-x-2 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl shadow-md transition duration-200 cursor-pointer disabled:opacity-50"
                >
                  <LucideIcons.Send className="h-4 w-4" />
                  <span>{submitting ? 'Submitting query...' : formSettings.submit_button_text}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Dynamic Contact CTA */}
        {contactPage.cta_heading && (
          <section 
            className="rounded-3xl overflow-hidden shadow-lg border border-slate-200 text-white py-14 px-6 relative bg-cover bg-center"
            style={{ backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.85), rgba(15, 23, 42, 0.9)), url("${contactPage.cta_bg_image}")` }}
            id="contact-cta-section"
          >
            <div className="absolute top-0 right-0 w-60 h-60 bg-blue-500/10 rounded-full blur-2xl"></div>
            <div className="max-w-2xl mx-auto text-center space-y-5 relative z-10">
              <h3 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">{contactPage.cta_heading}</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl mx-auto">{contactPage.cta_description}</p>
              
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                {contactPage.cta_enquiry_enabled && (
                  <a 
                    href="/#plans"
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm hover:shadow transition-all"
                  >
                    Book Counseling Session
                  </a>
                )}
                {contactPage.cta_whatsapp_enabled && (
                  <a 
                    href="https://wa.me/918722197924"
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm hover:shadow flex items-center gap-2 transition-all"
                  >
                    <span>💬</span>
                    <span>Direct WhatsApp Redirection</span>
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
