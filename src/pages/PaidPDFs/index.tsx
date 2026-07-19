import React, { useState, useEffect } from 'react';
import { FileText, Search, Tag, AlertCircle } from 'lucide-react';
import { dbService } from '../../services/db';
import { PDFProduct } from '../../types';
import { PDFCard } from '../../components/cards/PDFCard';

export const PaidPDFs: React.FC = () => {
  const [pdfs, setPDFs] = useState<PDFProduct[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'single' | 'bundle'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dbService.getPDFs().then(data => {
      setPDFs(data.filter(pdf => pdf.price > 0 && (pdf.status || 'published') === 'published'));
      setLoading(false);
    });
  }, []);

  const filteredPDFs = pdfs.filter(pdf => {
    const matchesSearch = pdf.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          pdf.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || pdf.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded inline-block">
          Premium Analytical Databases
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight tracking-tight">
          Counselling Cutoffs & Seat Preference Books
        </h1>
        <p className="text-xs text-slate-500 leading-relaxed">
          In-depth closing ranks data, annual fee matrices, state bond policies, and step-by-step seat locking manuals.
        </p>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row gap-3 justify-between items-center">
        {/* Search Input */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search MBBS cutoffs, BDS seat manuals, state bonds..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-600 bg-slate-50/50 text-slate-700"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex bg-slate-100 rounded-lg p-1 w-full md:w-auto shrink-0 justify-center">
          <button
            onClick={() => setSelectedType('all')}
            className={`px-3.5 py-1 rounded text-xs font-bold transition cursor-pointer ${
              selectedType === 'all' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            All Premium Guides
          </button>
          <button
            onClick={() => setSelectedType('single')}
            className={`px-3.5 py-1 rounded text-xs font-bold transition cursor-pointer ${
              selectedType === 'single' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Single PDFs
          </button>
          <button
            onClick={() => setSelectedType('bundle')}
            className={`px-3.5 py-1 rounded text-xs font-bold transition cursor-pointer ${
              selectedType === 'bundle' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Bundles
          </button>
        </div>
      </div>

      {/* PDFs Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 text-xs font-semibold">
          Loading premium resources...
        </div>
      ) : filteredPDFs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPDFs.map((pdf) => (
            <PDFCard key={pdf.id} pdf={pdf} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-slate-50 border border-dashed border-slate-200 rounded-2xl space-y-3 max-w-xl mx-auto p-6">
          <AlertCircle className="h-8 w-8 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">No Premium Guides Found</h3>
          <p className="text-xs text-slate-500">
            We couldn't find any premium resources matching "{searchQuery}". Try modifying your keywords or check back later!
          </p>
          <button
            onClick={() => { setSearchQuery(''); setSelectedType('all'); }}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold text-xs"
          >
            Reset Filters
          </button>
        </div>
      )}

    </div>
  );
};
