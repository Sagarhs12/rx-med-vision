import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  FileText, Layers, Check, ShoppingBag, ShieldCheck, 
  ArrowLeft, BookOpen
} from 'lucide-react';
import { dbService } from '../../services/db';
import { PDFProduct, WebsiteSettings } from '../../types';
import { resolveImageUrl } from '../../lib/drive';

export const PDFDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [pdf, setPdf] = useState<PDFProduct | null>(null);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [loading, setLoading] = useState(true);

  // Form states for purchasing
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    course: 'MBBS',
    exam: 'NEET UG'
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      Promise.all([
        dbService.getPDFById(id),
        dbService.getSettings()
      ]).then(([pdfData, settingsData]) => {
        if (pdfData) {
          setPdf(pdfData);
        }
        setSettings(settingsData);
        setLoading(false);
      });
    }
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePaidOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) return setError('Please enter your full name');
    if (!formData.phone.trim()) return setError('Please enter your WhatsApp phone number');
    if (!formData.email.trim()) return setError('Please enter your email');

    setSubmitting(true);

    try {
      if (!pdf || !settings) return;

      // 1. Save intent in booking_requests database with metadata
      await dbService.createBooking({
        student_name: formData.name,
        email: formData.email,
        phone: formData.phone,
        selected_plan: `PDF Purchase: ${pdf.title}`,
        exam: formData.exam,
        rank: 'N/A (PDF Buy)',
        marks: 'N/A',
        category: 'N/A',
        preferred_course: formData.course,
        preferred_college: 'N/A',
        question: `Student wants to purchase PDF: "${pdf.title}" for ₹${pdf.price}`
      });

      // 2. Format WhatsApp Purchase Request
      const whatsappNum = settings.whatsapp_number.replace(/\D/g, '') || '919429429420';
      const text = `🩺 *RX MED VISION - PDF PURCHASE REQUEST* 🩺
-------------------------------------
*Requested PDF:* ${pdf.title}
*Price:* ₹${pdf.price}
*Student Name:* ${formData.name}
*WhatsApp Phone:* ${formData.phone}
*Email:* ${formData.email}
*Target Course:* ${formData.course}
*Target Exam:* ${formData.exam}
-------------------------------------
Please send me the details and QR code to complete the payment and receive my PDF file.`;

      const encodedText = encodeURIComponent(text);
      const whatsappUrl = `https://wa.me/${whatsappNum}?text=${encodedText}`;

      setSuccess(true);
      setSubmitting(false);

      // Redirect to WhatsApp
      setTimeout(() => {
        window.open(whatsappUrl, '_blank', 'referrer');
      }, 1500);

    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-700"></div>
          <p className="text-xs font-semibold text-slate-500">Loading guide profile...</p>
        </div>
      </div>
    );
  }

  if (!pdf || !settings) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center space-y-4 px-4">
        <h2 className="text-xl font-bold font-display text-gray-800">Resource Profile Not Found</h2>
        <p className="text-sm text-gray-500">This guide ID does not exist or has been modified by the administrator.</p>
        <Link to="/" className="inline-block px-5 py-2 rounded-full bg-blue-700 text-white font-bold text-xs">
          Back to Safety
        </Link>
      </div>
    );
  }

  const isFree = pdf.price === 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16 space-y-12">
      {/* Back to catalog button */}
      <div>
        <Link 
          to={isFree ? '/free-pdfs' : '/paid-pdfs'}
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-gray-500 hover:text-blue-700 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to {isFree ? 'Free' : 'Premium'} Guides Catalog</span>
        </Link>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-12 items-start">
        
        {/* Left Column: Image and Details */}
        <div className="md:col-span-6 space-y-6">
          <div className="relative aspect-[4/3] sm:aspect-[4/5] rounded-3xl overflow-hidden border border-slate-100 bg-slate-950 shadow-md flex items-center justify-center p-6">
            <div 
              className="absolute inset-0 bg-cover bg-center blur-lg opacity-30 scale-110" 
              style={{ backgroundImage: `url(${resolveImageUrl(pdf.thumbnail_url) || 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=600'})` }}
            />
            <img
              src={resolveImageUrl(pdf.thumbnail_url) || 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=600'}
              alt={pdf.title}
              className="relative max-h-full w-auto aspect-[3/4] object-cover rounded-xl shadow-xl border border-white/10"
              referrerPolicy="no-referrer"
            />
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-xs text-[10px] font-bold text-white uppercase tracking-wider flex items-center space-x-1 z-10">
              {pdf.type === 'bundle' ? <Layers className="h-3 w-3 text-teal-400" /> : <FileText className="h-3 w-3 text-blue-400" />}
              <span>{pdf.type === 'bundle' ? 'Bundle Guide' : 'Single Guide'}</span>
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="text-2xl sm:text-3xl font-black font-display text-gray-900 leading-tight">
              {pdf.title}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
              {pdf.description}
            </p>
          </div>

          {/* Included details */}
          <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">File Inclusions & Features</h3>
            <ul className="space-y-2.5 text-xs text-slate-600">
              <li className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>100% Digital Reader (No downloads, eye safe)</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Verified analytical closing ranks & PUC formula keys</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Watermarked for copyright protection and verified authentic</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column: Interaction Form */}
        <div className="md:col-span-6">
          {isFree ? (
            /* Free Guide Download/View Interface */
            <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-center animate-fade-in">
              <div className="mx-auto w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600">
                <BookOpen className="h-6 w-6 text-emerald-600" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold font-display text-gray-900">Access Free Resource Ebook</h2>
                <p className="text-xs text-gray-500">
                  This ebook is hosted online. No registration required.
                </p>
              </div>

              <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl text-xs text-emerald-800 text-left leading-relaxed">
                📢 <strong>Note:</strong> Free syllabus trackers and formula keys are meant exclusively for student reference. If you require personalized state quota choice planning, explore our <strong>₹99 Consultation Plan</strong> on the home page.
              </div>

              <div className="border-t border-gray-100 pt-4 text-center">
                <p className="text-[11px] text-gray-400 font-mono">PDF ID: {pdf.id}</p>
              </div>
            </div>
          ) : (
            /* Paid Guide Request Form */
            <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              {success ? (
                <div className="text-center space-y-4 py-4">
                  <div className="mx-auto w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 text-2xl">
                    ✓
                  </div>
                  <h3 className="text-lg font-bold font-display text-emerald-800">Counselling Lead Saved!</h3>
                  <p className="text-xs text-emerald-600 leading-relaxed max-w-sm mx-auto">
                    Intent captured. We are redirecting you to WhatsApp Business to complete payment details and secure your file download link instantly.
                  </p>
                  <div className="text-[10px] font-medium text-emerald-500 animate-pulse">
                    Connecting to WhatsApp...
                  </div>
                </div>
              ) : (
                <form onSubmit={handlePaidOrder} className="space-y-5">
                  <div className="border-b border-gray-100 pb-3">
                    <span className="text-[10px] font-bold text-red-600 uppercase bg-red-50 px-2 py-0.5 rounded">
                      Premium Resource
                    </span>
                    <h2 className="text-lg font-bold font-display text-gray-900 mt-1.5">Purchase Reference Guide</h2>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Enter your phone to fetch checkout steps and obtain the file on WhatsApp.
                    </p>
                  </div>

                  {error && (
                    <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 text-xs text-rose-700">
                      ⚠️ {error}
                    </div>
                  )}

                  {/* Pricing Overview */}
                  <div className="bg-gray-50 rounded-2xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase">Discounted Offer Price</p>
                      <div className="flex items-baseline space-x-2 mt-0.5">
                        <span className="text-2xl font-extrabold font-display text-blue-900">₹{pdf.price}</span>
                        {pdf.old_price > pdf.price && (
                          <span className="text-xs text-gray-400 line-through">₹{pdf.old_price}</span>
                        )}
                      </div>
                    </div>
                    {pdf.discount > 0 && (
                      <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 font-extrabold text-[10px] uppercase">
                        Save {pdf.discount}%
                      </span>
                    )}
                  </div>

                  {/* Inputs */}
                  <div className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-500 uppercase">Your Full Name *</label>
                      <input
                        type="text"
                        name="name"
                        required
                        placeholder="e.g. Rahul Gowda"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50/50 focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-500 uppercase">WhatsApp Phone Number *</label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        placeholder="e.g. +91 94294 29420"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50/50 focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-500 uppercase">Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        required
                        placeholder="e.g. rahul@gmail.com"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50/50 focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-gray-500 uppercase">Core Exam *</label>
                        <select
                          name="exam"
                          value={formData.exam}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
                        >
                          <option value="NEET UG">NEET UG</option>
                          <option value="KCET">KCET</option>
                          <option value="COMEDK">COMEDK</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-gray-500 uppercase">Core Course *</label>
                        <select
                          name="course"
                          value={formData.course}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
                        >
                          <option value="MBBS">MBBS</option>
                          <option value="BDS">BDS</option>
                          <option value="BAMS">BAMS</option>
                          <option value="Veterinary">Veterinary</option>
                          <option value="Pharmacy">Pharmacy</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-start space-x-2.5 text-[11px] text-blue-800 font-medium">
                    <ShieldCheck className="h-4.5 w-4.5 text-blue-600 shrink-0 mt-0.5" />
                    <p>
                      Clicking below registers your order in our database and initiates chat with Sagar Sir on WhatsApp to safely obtain the premium PDF.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-full text-sm shadow-md transition flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                  >
                    <ShoppingBag className="h-4.5 w-4.5" />
                    <span>{submitting ? 'Creating Order Request...' : `Order PDF & Connect on WhatsApp`}</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
