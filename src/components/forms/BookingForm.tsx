import React, { useState } from 'react';
import { Send, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { CounsellingPlan, WebsiteSettings } from '../../types';
import { dbService } from '../../services/db';

interface BookingFormProps {
  plan: CounsellingPlan;
  settings: WebsiteSettings;
  onSuccess?: () => void;
}

export const BookingForm: React.FC<BookingFormProps> = ({ plan, settings, onSuccess }) => {
  const [formData, setFormData] = useState({
    student_name: '',
    email: '',
    phone: '',
    exam: 'NEET UG',
    rank: '',
    marks: '',
    category: 'General',
    preferred_course: 'MBBS',
    preferred_college: '',
    question: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Basic validation
    if (!formData.student_name.trim()) return setError('Please enter your full name');
    if (!formData.email.trim()) return setError('Please enter your email');
    if (!formData.phone.trim()) return setError('Please enter your active phone/WhatsApp number');
    if (!formData.rank.trim()) return setError('Please enter your rank');
    if (!formData.marks.trim()) return setError('Please enter your marks');

    setLoading(true);

    try {
      // 1. Save to Database
      await dbService.createBooking({
        student_name: formData.student_name,
        email: formData.email,
        phone: formData.phone,
        selected_plan: plan.name,
        exam: formData.exam,
        rank: formData.rank,
        marks: formData.marks,
        category: formData.category,
        preferred_course: formData.preferred_course,
        preferred_college: formData.preferred_college,
        question: formData.question
      });

      // 2. Format WhatsApp Message
      const whatsappNum = settings.whatsapp_number.replace(/\D/g, '') || '919429429420';
      const text = `🩺 *RX MED VISION BOOKING* 🩺
-------------------------------------
*Selected Plan:* ${plan.name} (₹${plan.price})
*Student Name:* ${formData.student_name}
*Phone:* ${formData.phone}
*Email:* ${formData.email}
*Exam:* ${formData.exam}
*Rank:* ${formData.rank}
*Marks:* ${formData.marks}
*Category:* ${formData.category}
*Course Preference:* ${formData.preferred_course}
*College Preference:* ${formData.preferred_college || 'Not Specified'}
*Specific Doubt/Query:* ${formData.question || 'None'}
-------------------------------------
Please confirm my booking and connect with senior counselors.`;

      const encodedText = encodeURIComponent(text);
      const whatsappUrl = `https://wa.me/${whatsappNum}?text=${encodedText}`;

      setSuccess(true);
      setLoading(false);

      if (onSuccess) onSuccess();

      // 3. Delayed Redirect to WhatsApp Business
      setTimeout(() => {
        window.open(whatsappUrl, '_blank', 'referrer');
      }, 1500);

    } catch (err: any) {
      setError(err.message || 'Something went wrong while saving your details.');
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 sm:p-8 text-center space-y-4">
        <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 text-3xl">
          ✓
        </div>
        <h3 className="text-xl font-bold font-display text-emerald-800">Booking Saved Successfully!</h3>
        <p className="text-emerald-700 text-sm leading-relaxed max-w-md mx-auto">
          We have securely logged your details. You are now being automatically redirected to WhatsApp Business to instantly initiate consultation with Sagar Sir and senior coordinators.
        </p>
        <div className="inline-flex items-center space-x-2 text-xs text-emerald-600 bg-emerald-100/50 px-3 py-1.5 rounded-full font-medium">
          <Sparkles className="h-3 w-3 animate-spin" />
          <span>Redirecting to WhatsApp Business...</span>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-gray-100 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="border-b border-gray-100 pb-4">
        <h3 className="text-lg font-bold font-display text-gray-900">Enter Your Counseling Profile</h3>
        <p className="text-xs text-gray-500 mt-1">
          Provide accurate details to help our counselors prepare the best branch-lock strategy.
        </p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 text-xs text-rose-700 font-medium">
          ⚠️ {error}
        </div>
      )}

      {/* Grid Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Full Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-600">Full Name *</label>
          <input
            type="text"
            name="student_name"
            required
            placeholder="e.g. Adarsh Gowda"
            value={formData.student_name}
            onChange={handleChange}
            className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-600 bg-gray-50/50"
          />
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-600">Email Address *</label>
          <input
            type="email"
            name="email"
            required
            placeholder="e.g. adarsh@gmail.com"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-600 bg-gray-50/50"
          />
        </div>

        {/* Phone */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-600">Phone / WhatsApp Number *</label>
          <input
            type="tel"
            name="phone"
            required
            placeholder="e.g. +91 98765 43210"
            value={formData.phone}
            onChange={handleChange}
            className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-600 bg-gray-50/50"
          />
        </div>

        {/* Exam */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-600">Counseling Entrance Exam *</label>
          <select
            name="exam"
            value={formData.exam}
            onChange={handleChange}
            className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-600 bg-gray-50/50"
          >
            <option value="NEET UG">NEET UG</option>
            <option value="KCET">KCET</option>
            <option value="COMEDK">COMEDK</option>
            <option value="MBBS College Transfer">MBBS / Professional Exam</option>
            <option value="BDS / AYUSH Round">BDS / BAMS / BHMS</option>
            <option value="Agri / Veterinary / Pharmacy">Veterinary / Agriculture / Pharmacy</option>
            <option value="Nursing / Allied Sciences">Nursing</option>
          </select>
        </div>

        {/* Rank */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-600">Your Rank (State / All India) *</label>
          <input
            type="text"
            name="rank"
            required
            placeholder="e.g. AI Rank 14,350 (or State 240)"
            value={formData.rank}
            onChange={handleChange}
            className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-600 bg-gray-50/50"
          />
        </div>

        {/* Marks */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-600">Your Exam Score / Marks *</label>
          <input
            type="text"
            name="marks"
            required
            placeholder="e.g. 624 / 720"
            value={formData.marks}
            onChange={handleChange}
            className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-600 bg-gray-50/50"
          />
        </div>

        {/* Category */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-600">Caste Category / Reservation Claim *</label>
          <input
            type="text"
            name="category"
            placeholder="e.g. General / OBC / SC-ST / GM / 2A / 3B"
            value={formData.category}
            onChange={handleChange}
            className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-600 bg-gray-50/50"
          />
        </div>

        {/* Preferred Course */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-600">Target Core Course *</label>
          <select
            name="preferred_course"
            value={formData.preferred_course}
            onChange={handleChange}
            className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-600 bg-gray-50/50"
          >
            <option value="MBBS">MBBS</option>
            <option value="BDS">BDS</option>
            <option value="BAMS">BAMS</option>
            <option value="BHMS">BHMS</option>
            <option value="Veterinary">Veterinary (BVSc)</option>
            <option value="Agriculture">Agriculture (BSc Agri)</option>
            <option value="Pharmacy">Pharmacy (B-Pharm/Pharm-D)</option>
            <option value="Nursing">Nursing (BSc Nursing)</option>
          </select>
        </div>
      </div>

      {/* Preferred Colleges */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-gray-600">College Preferences / Preferred States (Optional)</label>
        <input
          type="text"
          name="preferred_college"
          placeholder="e.g. KIMS Hubli, BMCRI Bangalore, or Government Colleges in Karnataka only"
          value={formData.preferred_college}
          onChange={handleChange}
          className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-600 bg-gray-50/50"
        />
      </div>

      {/* Special Question / Doubt */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-gray-600">Specific Doubt or Counselling Question (Optional)</label>
        <textarea
          name="question"
          rows={3}
          placeholder="Write details of any custom doubt, state reservation claim, or specific college you are aiming for."
          value={formData.question}
          onChange={handleChange}
          className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-600 bg-gray-50/50 resize-none"
        ></textarea>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start space-x-3 text-xs text-blue-800 font-medium">
        <ShieldCheck className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Your data is strictly confidential. Clicking below saves your student counseling profile to our database and initiates chat securely on WhatsApp Business. No payment is required upfront.
        </p>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center space-x-2 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-full shadow-md transition duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span>{loading ? 'Processing Registration...' : `Confirm Registration & Chat on WhatsApp`}</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
};
