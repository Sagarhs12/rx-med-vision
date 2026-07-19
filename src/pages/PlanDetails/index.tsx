import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, Check, X, ShieldAlert, Sparkles, Award, 
  HelpCircle, MessageSquare, HeartHandshake, FileText
} from 'lucide-react';
import { dbService } from '../../services/db';
import { CounsellingPlan, WebsiteSettings } from '../../types';
import { BookingForm } from '../../components/forms/BookingForm';

export const PlanDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [plan, setPlan] = useState<CounsellingPlan | null>(null);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      Promise.all([
        dbService.getPlanById(id),
        dbService.getSettings()
      ]).then(([planData, settingsData]) => {
        if (planData) {
          setPlan(planData);
        }
        setSettings(settingsData);
        setLoading(false);
      });
    }
  }, [id]);

  if (loading) {
    return <div className="py-24 text-center text-gray-400">Loading plan profile...</div>;
  }

  if (!plan || !settings) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center space-y-4">
        <h2 className="text-xl font-bold font-display text-gray-800">Plan Profile Not Found</h2>
        <p className="text-sm text-gray-500">This counselling package does not exist or has been modified by the administrator.</p>
        <Link to="/" className="inline-block px-5 py-2 rounded-full bg-blue-700 text-white font-bold text-xs">
          Back to Safety
        </Link>
      </div>
    );
  }

  const isEliteOrPremium = plan.price >= 6500;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16 space-y-12">
      
      {/* Back Button */}
      <div>
        <Link 
          to="/#plans"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-gray-500 hover:text-blue-700 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to All Counselling Support Plans</span>
        </Link>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* Left Column: Plan Specifications */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div className="bg-slate-900 text-slate-100 rounded-3xl p-6 sm:p-8 shadow-md border border-slate-800 relative overflow-hidden">
            <div className="absolute -right-12 -bottom-12 w-44 h-44 bg-blue-600/10 rounded-full blur-xl"></div>
            
            {plan.badge && (
              <span className="inline-block px-2.5 py-1 rounded bg-blue-600 text-white text-[9px] font-extrabold uppercase tracking-widest mb-4">
                {plan.badge}
              </span>
            )}

            <h1 className="text-2xl sm:text-3xl font-black font-display text-white tracking-tight">
              {plan.name}
            </h1>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed font-semibold">
              Best for: {plan.best_for}
            </p>

            {/* Price section */}
            <div className="mt-6 pt-6 border-t border-slate-800 flex items-baseline">
              <span className="text-4xl font-black font-display text-teal-400">
                ₹{plan.price.toLocaleString('en-IN')}
              </span>
              <span className="text-slate-400 text-xs font-medium ml-2">/ one-time support fee</span>
            </div>
          </div>

          {/* Included checklists */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">What is Guaranteed</h3>
              <ul className="space-y-3 text-xs sm:text-sm text-gray-600">
                {plan.included_features.map((feat, i) => (
                  <li key={i} className="flex items-start">
                    <Check className="h-4 w-4 text-emerald-500 shrink-0 mr-2.5 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {plan.excluded_features && plan.excluded_features.length > 0 && (
              <div className="pt-5 border-t border-gray-50 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Excluded From This Tier</h3>
                <ul className="space-y-2.5 text-xs text-gray-400 line-through">
                  {plan.excluded_features.map((feat, i) => (
                    <li key={i} className="flex items-start">
                      <X className="h-4 w-4 text-gray-300 shrink-0 mr-2.5 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Guarantee / trust callout */}
          <div className="p-5 bg-blue-50/50 border border-blue-100/50 rounded-2xl flex items-start space-x-3 text-xs text-blue-900 font-semibold leading-relaxed">
            <HeartHandshake className="h-5 w-5 text-blue-700 shrink-0 mt-0.5" />
            <p>
              Under Sagar Sir's trust policy, our team is directly legally liable to provide high-fidelity analysis matching previous years' real data. We never promise backdoor or illegal college management admissions.
            </p>
          </div>
        </div>

        {/* Right Column: Interactive Profile Booking Form */}
        <div className="lg:col-span-7">
          <BookingForm plan={plan} settings={settings} />
        </div>

      </div>
    </div>
  );
};
