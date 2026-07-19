import React from 'react';
import { Link } from 'react-router-dom';
import { Check, X, ShieldAlert, Sparkles, ArrowRight } from 'lucide-react';
import { CounsellingPlan } from '../../types';

interface PlanCardProps {
  plan: CounsellingPlan;
}

export const PlanCard: React.FC<PlanCardProps> = ({ plan }) => {
  // Highlight premium/popular plans
  const isPremium = plan.price >= 6500;
  const isGuided = plan.price === 3500;

  return (
    <div 
      className={`relative flex flex-col h-full rounded-2xl border transition duration-300 ${
        isGuided 
          ? 'bg-white border-blue-500 shadow-md md:scale-[1.02] z-10' 
          : isPremium 
            ? 'bg-blue-900 border-blue-800 shadow-xl text-white' 
            : 'bg-white border-slate-200 shadow-sm hover:shadow'
      }`}
      id={`plan-card-${plan.id}`}
    >
      {/* Popular/Premium Badge Banner */}
      {isGuided && (
        <span className="absolute -top-3 left-4 px-3 py-1 bg-blue-600 text-white rounded text-[10px] font-black uppercase tracking-wider shadow">
          RECOMMENDED
        </span>
      )}
      {isPremium && (
        <span className="absolute -top-3 right-4 bg-yellow-400 text-blue-900 text-[10px] font-black px-2 py-0.5 rounded shadow">
          POPULAR
        </span>
      )}
      {!isGuided && !isPremium && plan.badge && (
        <span className="absolute -top-3 left-4 px-2.5 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 rounded text-[10px] font-bold uppercase tracking-wider">
          {plan.badge}
        </span>
      )}

      {/* Card Header */}
      <div className={`p-5 flex-1 flex flex-col justify-between ${isPremium ? 'border-b border-blue-800' : 'border-b border-slate-100'}`}>
        <div>
          <h3 className={`text-base font-bold tracking-tight mt-1 ${isPremium ? 'text-white' : 'text-slate-900'}`}>{plan.name}</h3>
          <p className={`text-[11px] mt-1 min-h-[32px] leading-snug ${isPremium ? 'text-blue-200' : 'text-slate-400'}`}>{plan.best_for}</p>

          {/* Price Tag */}
          <div className="mt-3 flex items-baseline">
            <span className={`text-2xl font-black tracking-tight ${isPremium ? 'text-yellow-400' : isGuided ? 'text-blue-600' : 'text-slate-900'}`}>
              ₹{plan.price.toLocaleString('en-IN')}
            </span>
            <span className={`text-[10px] font-semibold ml-1.5 ${isPremium ? 'text-blue-300' : 'text-slate-400'}`}>/ rupees</span>
          </div>
        </div>

        {/* Features Checklist */}
        <div className="mt-4 space-y-3">
          <p className={`text-[10px] font-bold uppercase tracking-wider ${isPremium ? 'text-blue-300' : 'text-slate-400'}`}>What's Included</p>
          <ul className="space-y-2">
            {plan.included_features.map((feature, i) => (
              <li key={i} className={`flex items-start text-[11px] leading-normal ${isPremium ? 'text-blue-100' : 'text-slate-600'}`}>
                <Check className={`h-3.5 w-3.5 shrink-0 mr-2 mt-0.5 ${isPremium ? 'text-yellow-400' : 'text-blue-600'}`} />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {plan.excluded_features && plan.excluded_features.length > 0 && (
            <div className={`pt-3 border-t space-y-2 ${isPremium ? 'border-blue-800/60' : 'border-slate-100'}`}>
              <p className={`text-[10px] font-bold uppercase tracking-wider ${isPremium ? 'text-blue-400' : 'text-slate-400'}`}>Not Included</p>
              <ul className="space-y-1.5">
                {plan.excluded_features.map((feature, i) => (
                  <li key={i} className={`flex items-start text-[11px] leading-normal line-through ${isPremium ? 'text-blue-300/50' : 'text-slate-400'}`}>
                    <X className="h-3.5 w-3.5 text-gray-300 shrink-0 mr-2 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Card Actions */}
      <div className={`p-4 rounded-b-2xl space-y-2 ${isPremium ? 'bg-blue-950/20' : 'bg-slate-50/50'}`}>
        <Link
          to={`/plan/${plan.id}`}
          className={`w-full py-2 px-3 rounded-lg font-bold text-xs shadow-xs transition text-center flex items-center justify-center space-x-1.5 cursor-pointer ${
            isPremium
              ? 'bg-yellow-400 text-blue-900 hover:bg-yellow-300'
              : isGuided
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-800 hover:bg-slate-50'
          }`}
        >
          <span>Book Plan</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          to={`/plan/${plan.id}`}
          className={`block text-center text-[10px] font-semibold py-0.5 transition ${isPremium ? 'text-blue-300 hover:text-white' : 'text-slate-500 hover:text-blue-600'}`}
        >
          View Plan Details
        </Link>
      </div>
    </div>
  );
};
