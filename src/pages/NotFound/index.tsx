import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Home, PhoneCall, HelpCircle } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center bg-slate-50 px-4 sm:px-6 py-12">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-6 text-center animate-fade-in">
        {/* Large Friendly Alert Icon with Pulse effect */}
        <div className="mx-auto w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center text-amber-600 relative">
          <ShieldAlert className="h-10 w-10 animate-pulse" />
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-500"></span>
          </span>
        </div>

        {/* Heading */}
        <div className="space-y-2">
          <h1 className="text-3xl font-black font-display text-slate-900 tracking-tight leading-none">
            Page Not Found
          </h1>
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest font-mono text-[10px]">
            Error Code 404
          </p>
        </div>

        {/* Informative Message */}
        <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
          We couldn't find the medical counseling guide or administrative route you were trying to reach. It may have been relocated, or the link may be outdated.
        </p>

        {/* Quick Help box */}
        <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-start space-x-3 text-left">
          <HelpCircle className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-slate-800">Need Immediate Help?</h4>
            <p className="text-[11px] text-slate-500 leading-normal">
              If you have urgent queries about KCET state counseling or NEET choice locking, connect directly with Sagar Sir.
            </p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            to="/"
            className="flex-1 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-full text-xs shadow-md transition flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Home className="h-4 w-4" />
            <span>Go to Home</span>
          </Link>
          <Link
            to="/contact"
            className="flex-1 py-3 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-full text-xs border border-slate-200 transition flex items-center justify-center space-x-2 cursor-pointer"
          >
            <PhoneCall className="h-4 w-4" />
            <span>Contact Us</span>
          </Link>
        </div>

        <div className="border-t border-slate-100 pt-4 text-center">
          <p className="text-[10px] text-slate-400 font-mono">RX MED VISION Guidance Platform</p>
        </div>
      </div>
    </div>
  );
};
