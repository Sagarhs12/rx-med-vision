import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Layers, Download, Eye, Tag, ExternalLink } from 'lucide-react';
import { PDFProduct } from '../../types';
import { resolveImageUrl } from '../../lib/drive';

interface PDFCardProps {
  pdf: PDFProduct;
}

export const PDFCard: React.FC<PDFCardProps> = ({ pdf }) => {
  const isFree = pdf.price === 0;
  const resolvedThumbnail = resolveImageUrl(pdf.thumbnail_url);

  return (
    <div 
      className="group bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow hover:border-blue-600 transition-all duration-300 flex flex-col h-full animate-fade-in"
      id={`pdf-card-${pdf.id}`}
    >
      {/* Thumbnail with Overlay Badges */}
      <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden shrink-0 flex items-center justify-center p-3">
        {/* Blurred background cover image for rich depth effect */}
        <div 
          className="absolute inset-0 bg-cover bg-center blur-md opacity-25 scale-110" 
          style={{ backgroundImage: `url(${resolvedThumbnail || 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=400'})` }}
        />
        <img
          src={resolvedThumbnail || 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=400'}
          alt={pdf.title}
          className="relative h-full w-auto aspect-[3/4] object-cover rounded-md shadow-md group-hover:scale-102 transition-transform duration-500 border border-white/10"
          referrerPolicy="no-referrer"
        />
        
        {/* Type Badge (Single vs Bundle) */}
        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-slate-900/80 backdrop-blur-xs text-white text-[9px] font-bold uppercase tracking-wider flex items-center space-x-1 z-10">
          {pdf.type === 'bundle' ? (
            <>
              <Layers className="h-3 w-3 text-teal-400" />
              <span>Bundle Pack</span>
            </>
          ) : (
            <>
              <FileText className="h-3 w-3 text-blue-400" />
              <span>Single PDF</span>
            </>
          )}
        </span>

        {/* Free / Discount Badge */}
        {isFree ? (
          <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-extrabold uppercase tracking-widest animate-pulse shadow z-10">
            Free Resource
          </span>
        ) : (
          pdf.discount > 0 && (
            <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-extrabold uppercase tracking-widest shadow z-10">
              {pdf.discount}% Off
            </span>
          )
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          {/* Title */}
          <h3 className="font-bold text-slate-900 text-sm leading-snug group-hover:text-blue-600 transition">
            {pdf.title}
          </h3>
          {/* Description */}
          <p className="text-xs text-slate-500 leading-normal line-clamp-2">
            {pdf.description}
          </p>
        </div>

        {/* Pricing & CTA */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <div>
            {isFree ? (
              <span className="text-emerald-700 font-extrabold text-xs tracking-tight uppercase flex items-center space-x-1">
                <Download className="h-3.5 w-3.5" />
                <span>FREE</span>
              </span>
            ) : (
              <div className="space-y-0.5">
                <div className="flex items-center space-x-1.5">
                  <span className="text-slate-900 font-extrabold text-sm">
                    ₹{pdf.price}
                  </span>
                  {pdf.old_price > pdf.price && (
                    <span className="text-slate-400 line-through text-[10px]">
                      ₹{pdf.old_price}
                    </span>
                  )}
                </div>
                <p className="text-[9px] font-bold text-red-500 uppercase tracking-wider">Limited Offer</p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {isFree && pdf.drive_view_link ? (
              <a
                href={pdf.drive_view_link}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
              >
                <span>Read</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}

            <Link
              to={`/pdf/${pdf.id}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1 shadow-xs ${
                isFree && pdf.drive_view_link
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  : isFree
                    ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <span>{isFree && pdf.drive_view_link ? 'Info' : isFree ? 'Download' : 'Get PDF'}</span>
              <Eye className="h-3 w-3 ml-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
