import React, { useEffect, useState } from 'react';
import { 
  FileText, Plus, Search, Edit, Trash2, X, Check, Eye, AlertCircle, 
  Layers, Download, Star, Sparkles, Copy, FilePlus2, BookOpen, CheckSquare, Square
} from 'lucide-react';
import { dbService } from '../../services/db';
import { PDFProduct, PDFType } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { resolveImageUrl } from '../../lib/drive';

export const Products: React.FC = () => {
  const { user } = useAuth();
  const [pdfs, setPDFs] = useState<PDFProduct[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Tab selector: 'free' | 'paid' | 'bundle'
  const [activeCatalogTab, setActiveCatalogTab] = useState<'free' | 'paid' | 'bundle'>('free');

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Bulk Selection States
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Preview Modal
  const [previewPdf, setPreviewPdf] = useState<PDFProduct | null>(null);

  // Form states
  const [activePdf, setActivePdf] = useState<Partial<PDFProduct> | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formThumbnail, setFormThumbnail] = useState('');
  const [formPrice, setFormPrice] = useState(0);
  const [formOldPrice, setFormOldPrice] = useState(0);
  const [formStoragePath, setFormStoragePath] = useState('');
  
  // Granular Prompt 2 fields
  const [formCategory, setFormCategory] = useState('Syllabus');
  const [formCourse, setFormCourse] = useState('MBBS');
  const [formTags, setFormTags] = useState('');
  const [formSeoTitle, setFormSeoTitle] = useState('');
  const [formSeoDesc, setFormSeoDesc] = useState('');
  const [formDisplayOrder, setFormDisplayOrder] = useState(1);
  const [formStatus, setFormStatus] = useState<'draft' | 'published' | 'archived'>('published');
  const [formFeatured, setFormFeatured] = useState(false);
  const [formBestSeller, setFormBestSeller] = useState(false);
  const [formDownloadsCount, setFormDownloadsCount] = useState(0);
  
  // For Paid previews and bundles checklist
  const [formPreviewImages, setFormPreviewImages] = useState<string>('');
  const [formPdfsIncluded, setFormPdfsIncluded] = useState<string[]>([]); // PDFs included in Bundle
  const [formDriveViewLink, setFormDriveViewLink] = useState('');

  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const loadPDFs = async () => {
    setLoading(true);
    const data = await dbService.getPDFs();
    setPDFs(data);
    setLoading(false);
  };

  useEffect(() => {
    loadPDFs();
  }, []);

  // Filter lists based on Tab (Free vs Paid vs Bundle)
  const getTabFilteredPDFs = () => {
    return pdfs.filter(pdf => {
      if (activeCatalogTab === 'free') {
        return pdf.price === 0 && pdf.type !== 'bundle';
      } else if (activeCatalogTab === 'paid') {
        return pdf.price > 0 && pdf.type !== 'bundle';
      } else {
        return pdf.type === 'bundle';
      }
    });
  };

  const filteredPDFs = getTabFilteredPDFs().filter(pdf => {
    const matchesSearch = 
      pdf.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (pdf.subtitle || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      pdf.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCourse = courseFilter === 'all' || (pdf.course || 'MBBS') === courseFilter;
    const matchesCategory = categoryFilter === 'all' || (pdf.category || 'Syllabus') === categoryFilter;
    const matchesStatus = statusFilter === 'all' || (pdf.status || 'published') === statusFilter;

    return matchesSearch && matchesCourse && matchesCategory && matchesStatus;
  });

  const handleAddClick = () => {
    setActivePdf({});
    setFormTitle('');
    setFormSubtitle('');
    setFormDesc('');
    setFormThumbnail('https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=600');
    setFormPrice(activeCatalogTab === 'free' ? 0 : 299);
    setFormOldPrice(activeCatalogTab === 'free' ? 199 : 899);
    setFormStoragePath('essential-syllabus-tracker.pdf');
    setFormCategory('Syllabus');
    setFormCourse('MBBS');
    setFormTags('NEET UG, Syllabus, Medical counseling');
    setFormSeoTitle('');
    setFormSeoDesc('');
    setFormDisplayOrder(pdfs.length + 1);
    setFormStatus('published');
    setFormFeatured(false);
    setFormBestSeller(false);
    setFormDownloadsCount(0);
    setFormPreviewImages('');
    setFormPdfsIncluded([]);
    setFormDriveViewLink('');
    setError('');
  };

  const handleEditClick = (p: PDFProduct) => {
    setActivePdf(p);
    setFormTitle(p.title);
    setFormSubtitle(p.subtitle || '');
    setFormDesc(p.description);
    setFormThumbnail(p.thumbnail_url);
    setFormPrice(p.price);
    setFormOldPrice(p.old_price);
    setFormStoragePath(p.storage_path);
    setFormCategory(p.category || 'Syllabus');
    setFormCourse(p.course || 'MBBS');
    setFormTags(p.tags ? p.tags.join(', ') : '');
    setFormSeoTitle(p.seo_title || '');
    setFormSeoDesc(p.seo_description || '');
    setFormDisplayOrder(p.display_order || 1);
    setFormStatus(p.status || 'published');
    setFormFeatured(p.featured);
    setFormBestSeller(p.best_seller || false);
    setFormDownloadsCount(p.downloads_count || 0);
    setFormPreviewImages(p.preview_images ? p.preview_images.join(', ') : '');
    setFormPdfsIncluded(p.pdfs_included || []);
    setFormDriveViewLink(p.drive_view_link || '');
    setError('');
  };

  // Duplicate/Clone ebook
  const handleDuplicate = async (p: PDFProduct) => {
    const duplicatedPayload: Omit<PDFProduct, 'id' | 'created_at'> = {
      ...p,
      title: `Copy of ${p.title}`,
      display_order: (p.display_order || 1) + 1,
      status: 'draft' // Default clone to draft status for review
    };

    try {
      if (!user) return alert('Not authenticated');
      await dbService.createPDF(duplicatedPayload);
      alert('Ebook duplicated successfully into drafts.');
      loadPDFs();
    } catch (e: any) {
      alert(e.message || 'Duplicate action failed');
    }
  };

  // Bulk controls
  const handleToggleSelectAll = () => {
    if (selectedIds.length === filteredPDFs.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredPDFs.map(p => p.id));
    }
  };

  const handleToggleSelectRow = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(x => x !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBulkAction = async (action: 'publish' | 'archive' | 'delete') => {
    if (selectedIds.length === 0) return alert('No items selected.');
    if (!user) return alert('Not authenticated.');

    const isSuperAdmin = user?.role === 'super_admin';
    if (!isSuperAdmin) {
      const confirmMsg = `Are you sure you want to bulk ${action} ${selectedIds.length} ebooks?`;
      if (!window.confirm(confirmMsg)) return;
    }

    try {
      if (action === 'delete') {
        await Promise.all(selectedIds.map(id => dbService.deletePDF(id)));
      } else {
        const matchingPDFs = pdfs.filter(p => selectedIds.includes(p.id));
        await Promise.all(matchingPDFs.map(pdf => {
          const updated: PDFProduct = {
            ...pdf,
            status: action === 'publish' ? 'published' : 'archived'
          };
          return dbService.updatePDF(pdf.id, updated);
        }));
      }
      setSelectedIds([]);
      alert(`Bulk ${action} executed successfully!`);
      loadPDFs();
    } catch (e: any) {
      alert(e.message || 'Bulk execution failed');
    }
  };

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formTitle.trim()) return setError('Please enter a title.');
    if (!formDesc.trim()) return setError('Please enter a description.');
    if (formPrice < 0 || formOldPrice < 0) return setError('Prices cannot be negative.');

    // Calculate discount automatically
    let discount = 0;
    if (formOldPrice > formPrice && formOldPrice > 0) {
      discount = Math.round(((formOldPrice - formPrice) / formOldPrice) * 100);
    }

    // Split inputs
    const tagsArr = formTags ? formTags.split(',').map(t => t.trim()).filter(Boolean) : [];
    const previewImgArr = formPreviewImages ? formPreviewImages.split(',').map(i => i.trim()).filter(Boolean) : [];

    // Savings sum for bundle type
    let finalPrice = formPrice;
    let savingsAmount = 0;
    if (activeCatalogTab === 'bundle') {
      const selectedPdfs = pdfs.filter(p => formPdfsIncluded.includes(p.id));
      const autoOriginalSum = selectedPdfs.reduce((sum, p) => sum + (p.price || 0), 0);
      savingsAmount = autoOriginalSum > formPrice ? autoOriginalSum - formPrice : 0;
    }

    const pdfPayload: Omit<PDFProduct, 'id' | 'created_at'> = {
      title: formTitle,
      subtitle: formSubtitle,
      description: formDesc,
      type: activeCatalogTab === 'bundle' ? 'bundle' : 'single',
      thumbnail_url: formThumbnail,
      price: activeCatalogTab === 'free' ? 0 : formPrice,
      old_price: activeCatalogTab === 'free' ? 199 : formOldPrice,
      discount: activeCatalogTab === 'free' ? 100 : discount,
      featured: formFeatured,
      storage_path: formStoragePath,
      // Extends fields
      category: formCategory,
      course: formCourse,
      tags: tagsArr,
      seo_title: formSeoTitle || formTitle,
      seo_description: formSeoDesc || formDesc,
      display_order: Number(formDisplayOrder),
      status: formStatus,
      best_seller: formBestSeller,
      downloads_count: formDownloadsCount,
      preview_images: previewImgArr,
      pdfs_included: activeCatalogTab === 'bundle' ? formPdfsIncluded : [],
      savings: savingsAmount,
      drive_view_link: formDriveViewLink,
      publish_date: new Date().toISOString()
    };

    try {
      if (!user) return setError('Not authenticated.');

      const isEdit = activePdf && activePdf.id;
      const targetPdf = isEdit ? { ...activePdf, ...pdfPayload } as PDFProduct : pdfPayload as PDFProduct;
      const moduleKey = activeCatalogTab === 'bundle' ? 'pdf_bundles' : 'pdf_products';

      const result = await dbService.proposeOrApplyUpdate(
        moduleKey,
        isEdit ? `Update Ebook: ${formTitle}` : `Create Ebook: ${formTitle}`,
        isEdit ? activePdf : null,
        targetPdf,
        user,
        () => isEdit ? dbService.updatePDF(activePdf!.id!, targetPdf) : dbService.createPDF(pdfPayload)
      );

      if (result.status === 'pending_approval') {
        alert('Proposal submitted! Your ebook directory updates are held as a draft pending Super Admin approval.');
      }

      setActivePdf(null);
      loadPDFs();
    } catch (err: any) {
      setError(err.message || 'Error saving PDF product.');
    }
  };

  const handleDelete = async (id: string) => {
    if (user?.role === 'super_admin') {
      try {
        const currentPdf = pdfs.find(p => p.id === id);
        const moduleKey = currentPdf?.type === 'bundle' ? 'pdf_bundles' : 'pdf_products';
        await dbService.proposeOrApplyUpdate(
          moduleKey,
          `Delete listed Guide: ${currentPdf?.title || 'Unknown'}`,
          currentPdf,
          null,
          user,
          () => dbService.deletePDF(id)
        );
        loadPDFs();
      } catch (err) {
        console.error('Error deleting guide:', err);
      }
    } else {
      setDeleteId(id);
    }
  };

  // Toggle checklist selection for PDF inclusion inside Bundle creator
  const handleTogglePdfInclusion = (pdfId: string) => {
    if (formPdfsIncluded.includes(pdfId)) {
      setFormPdfsIncluded(formPdfsIncluded.filter(id => id !== pdfId));
    } else {
      setFormPdfsIncluded([...formPdfsIncluded, pdfId]);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black font-display text-gray-900 flex items-center space-x-2">
            <span>📚</span>
            <span>Master PDF Ebook & Bundle Directory</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Build option filling sheets, group syllabus directories into bundle packs, and edit detailed SEO metadata.
          </p>
        </div>

        <button
          onClick={handleAddClick}
          className="px-5 py-2.5 rounded-full bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow flex items-center space-x-1.5 cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Add {activeCatalogTab === 'free' ? 'Free PDF' : activeCatalogTab === 'paid' ? 'Paid PDF' : 'Bundle'}</span>
        </button>
      </div>

      {/* Catalog Split Tabs */}
      <div className="border-b border-gray-100 flex space-x-4 text-xs font-bold uppercase tracking-wider">
        {(['free', 'paid', 'bundle'] as const).map((tab) => {
          const counts = pdfs.filter(p => {
            if (tab === 'free') return p.price === 0 && p.type !== 'bundle';
            if (tab === 'paid') return p.price > 0 && p.type !== 'bundle';
            return p.type === 'bundle';
          }).length;

          return (
            <button
              key={tab}
              onClick={() => {
                setActiveCatalogTab(tab);
                setSelectedIds([]);
                setSearchQuery('');
              }}
              className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
                activeCatalogTab === tab
                  ? 'border-blue-700 text-blue-700 font-black'
                  : 'border-transparent text-gray-400 hover:text-gray-900'
              }`}
            >
              <span>{tab} resource books</span>
              <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded font-mono text-[10px]">
                {counts}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filters bar */}
      <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-3xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          
          {/* Search */}
          <div className="relative md:col-span-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search guides by title, subtitle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
            />
          </div>

          {/* Course filter */}
          <div className="md:col-span-3">
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
            >
              <option value="all">All Course Targets</option>
              <option value="MBBS">MBBS</option>
              <option value="BDS">BDS</option>
              <option value="BAMS">BAMS</option>
              <option value="Veterinary">Veterinary</option>
              <option value="Pharmacy">Pharmacy</option>
            </select>
          </div>

          {/* Category filter */}
          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
            >
              <option value="all">All Ebook Categories</option>
              <option value="Syllabus">Syllabus Tracker</option>
              <option value="Cutoff">Closing Cutoffs</option>
              <option value="Option Entry">Choice Option Sheets</option>
              <option value="Bond Policy">Bond & Penalties</option>
            </select>
          </div>

          {/* Status filter */}
          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
            >
              <option value="all">All States</option>
              <option value="published">Published</option>
              <option value="draft">Drafts</option>
              <option value="archived">Archived</option>
            </select>
          </div>

        </div>

        {/* Bulk Action Controls */}
        {selectedIds.length > 0 && (
          <div className="bg-blue-50 border border-blue-100 px-4 py-3 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 animate-fade-in">
            <span className="text-xs font-bold text-blue-800">
              Selected {selectedIds.length} Ebooks
            </span>
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <button
                onClick={() => handleBulkAction('publish')}
                className="flex-1 sm:flex-none px-3.5 py-1.5 bg-white border border-blue-200 hover:bg-slate-50 text-blue-700 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer"
              >
                Bulk Publish
              </button>
              <button
                onClick={() => handleBulkAction('archive')}
                className="flex-1 sm:flex-none px-3.5 py-1.5 bg-white border border-blue-200 hover:bg-slate-50 text-blue-700 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer"
              >
                Bulk Archive
              </button>
              <button
                onClick={() => handleBulkAction('delete')}
                className="flex-1 sm:flex-none px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer"
              >
                Bulk Delete
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Products list table */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading catalog records...</div>
      ) : filteredPDFs.length > 0 ? (
        <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-3xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead className="bg-slate-900 text-slate-200 uppercase font-mono tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3.5 w-12 text-center">
                    <button 
                      type="button" 
                      onClick={handleToggleSelectAll}
                      className="text-slate-400 hover:text-white"
                    >
                      {selectedIds.length === filteredPDFs.length ? (
                        <CheckSquare className="h-4.5 w-4.5" />
                      ) : (
                        <Square className="h-4.5 w-4.5" />
                      )}
                    </button>
                  </th>
                  <th className="px-5 py-3.5">Ebook Details</th>
                  <th className="px-5 py-3.5">Course / Cat</th>
                  <th className="px-5 py-3.5">Pricing details</th>
                  <th className="px-5 py-3.5">Attributes</th>
                  <th className="px-5 py-3.5">State</th>
                  <th className="px-5 py-3.5 text-right">Options</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {filteredPDFs.map((pdf) => {
                  const isSelected = selectedIds.includes(pdf.id);
                  return (
                    <tr key={pdf.id} className={`hover:bg-slate-50/50 transition ${isSelected ? 'bg-blue-50/10' : ''}`}>
                      
                      {/* Checkbox */}
                      <td className="px-5 py-4 text-center">
                        <button 
                          type="button" 
                          onClick={() => handleToggleSelectRow(pdf.id)}
                          className="text-gray-400 hover:text-blue-700"
                        >
                          {isSelected ? (
                            <CheckSquare className="h-4.5 w-4.5 text-blue-700" />
                          ) : (
                            <Square className="h-4.5 w-4.5" />
                          )}
                        </button>
                      </td>

                      {/* Cover & Title */}
                      <td className="px-5 py-4 max-w-sm">
                        <div className="flex items-center space-x-4">
                          <img 
                            src={resolveImageUrl(pdf.thumbnail_url)} 
                            alt={pdf.title} 
                            className="w-12 h-16 rounded object-cover border border-gray-100 shrink-0 shadow-3xs"
                            referrerPolicy="no-referrer"
                          />
                          <div className="space-y-0.5">
                            <p className="font-extrabold text-gray-900 text-xs sm:text-sm leading-tight">{pdf.title}</p>
                            {pdf.subtitle && <p className="text-[10px] text-gray-500 font-semibold line-clamp-1">{pdf.subtitle}</p>}
                            <p className="text-[10px] text-gray-400 line-clamp-1">{pdf.description}</p>
                            
                            {/* Bundle specific tag */}
                            {pdf.type === 'bundle' && pdf.pdfs_included && (
                              <div className="flex items-center space-x-1.5 pt-1">
                                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[8px] font-black uppercase">
                                  {pdf.pdfs_included.length} Ebooks bundled
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Course / Category */}
                      <td className="px-5 py-4 space-y-1">
                        <span className="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[9px] font-black uppercase">
                          {pdf.course || 'MBBS'}
                        </span>
                        <p className="text-[10px] text-gray-500 font-semibold uppercase">{pdf.category || 'Syllabus'}</p>
                      </td>

                      {/* Pricing */}
                      <td className="px-5 py-4 font-mono font-bold">
                        {pdf.price === 0 ? (
                          <span className="text-emerald-700 font-extrabold text-xs">FREE PDF</span>
                        ) : (
                          <div className="space-y-0.5">
                            <p className="text-slate-900 text-xs">₹{pdf.price}</p>
                            {pdf.old_price > pdf.price && (
                              <p className="text-gray-400 line-through text-[10px]">₹{pdf.old_price} ({pdf.discount}% Off)</p>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Attributes (Featured, bestseller) */}
                      <td className="px-5 py-4 space-y-1">
                        <div className="flex flex-wrap gap-1">
                          {pdf.featured && (
                            <span className="inline-flex items-center space-x-0.5 px-2 py-0.5 bg-yellow-50 text-yellow-800 rounded-full text-[8px] font-black uppercase">
                              <Star className="h-3 w-3 fill-yellow-500 text-yellow-500 shrink-0" />
                              <span>Featured</span>
                            </span>
                          )}
                          {pdf.best_seller && (
                            <span className="inline-flex items-center space-x-0.5 px-2 py-0.5 bg-red-50 text-red-700 rounded-full text-[8px] font-black uppercase">
                              <Sparkles className="h-3 w-3 text-red-500 shrink-0" />
                              <span>Best Seller</span>
                            </span>
                          )}
                          <span className="inline-block px-1.5 py-0.5 bg-gray-50 text-gray-400 rounded text-[9px] font-mono">
                            {pdf.downloads_count || 0} DLs
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider ${
                          (pdf.status || 'published') === 'published'
                            ? 'bg-emerald-50 text-emerald-800'
                            : (pdf.status || 'published') === 'draft'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-gray-100 text-gray-600'
                        }`}>
                          {pdf.status || 'published'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => setPreviewPdf(pdf)}
                            className="p-1.5 hover:bg-slate-50 text-slate-500 rounded-lg transition"
                            title="Mock Reader Preview"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDuplicate(pdf)}
                            className="p-1.5 hover:bg-slate-50 text-slate-500 rounded-lg transition cursor-pointer"
                            title="Duplicate/Clone Ebook"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleEditClick(pdf)}
                            className="p-1.5 hover:bg-blue-50 text-blue-700 rounded-lg transition"
                            title="Edit attributes"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(pdf.id)}
                            className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-dashed border-gray-200 rounded-3xl space-y-4 max-w-xl mx-auto p-8 shadow-3xs">
          <AlertCircle className="h-10 w-10 text-gray-300 mx-auto" />
          <h3 className="text-lg font-bold font-display text-gray-800">No {activeCatalogTab} resources found</h3>
          <p className="text-xs text-gray-500">
            Publish your very first downloadable PDF guide or preference bundle pack to display them on target pages!
          </p>
          <button onClick={handleAddClick} className="px-5 py-2 rounded-full bg-blue-700 text-white font-bold text-xs cursor-pointer">
            Create listing
          </button>
        </div>
      )}

      {/* ================= MODAL 1: PREVIEW MOCK EBOOK ================= */}
      {previewPdf && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl relative">
            <button 
              type="button"
              onClick={() => setPreviewPdf(null)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center space-y-4 pt-4">
              <img 
                src={resolveImageUrl(previewPdf.thumbnail_url)} 
                alt={previewPdf.title} 
                className="w-28 h-36 rounded object-cover border border-gray-200 mx-auto shadow-sm"
                referrerPolicy="no-referrer"
              />
              <div className="space-y-1">
                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[9px] font-black uppercase">
                  {previewPdf.course || 'MBBS'} • {previewPdf.category || 'Syllabus'}
                </span>
                <h3 className="font-extrabold text-slate-950 text-sm leading-tight pt-1">{previewPdf.title}</h3>
                {previewPdf.subtitle && <p className="text-xs text-gray-500 font-semibold">{previewPdf.subtitle}</p>}
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-gray-100 text-xs text-slate-700 leading-relaxed max-h-48 overflow-y-auto">
              <p className="font-extrabold text-slate-900 mb-1">Ebook Description</p>
              <p>{previewPdf.description}</p>
              {previewPdf.type === 'bundle' && previewPdf.pdfs_included && (
                <div className="mt-3 space-y-1">
                  <p className="font-extrabold text-slate-900">Included PDF Files:</p>
                  {pdfs.filter(p => previewPdf.pdfs_included?.includes(p.id)).map(p => (
                    <p key={p.id} className="flex items-center text-indigo-700 font-bold text-[10px]">
                      <FileText className="h-3 w-3 mr-1.5 shrink-0" /> {p.title}
                    </p>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-between items-center bg-blue-50/50 p-4 rounded-2xl">
              <div>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Pricing Structure</p>
                <p className="text-xs font-black text-slate-900">
                  {previewPdf.price === 0 ? 'FREE DOWNLOAD' : `₹${previewPdf.price} (MRP: ₹${previewPdf.old_price})`}
                </p>
              </div>
              <span className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center">
                <Download className="h-3.5 w-3.5 mr-1" /> Simulate DL
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: CRUD PRODUCT FORM ================= */}
      {activePdf && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form 
            onSubmit={handleSaveSubmit} 
            className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 max-w-xl w-full space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto no-scrollbar"
          >
            <button 
              type="button"
              onClick={() => setActivePdf(null)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="border-b border-gray-100 pb-3">
              <span className="text-[10px] font-black uppercase tracking-widest bg-blue-50 text-blue-800 px-2.5 py-0.5 rounded">
                Ebook Designer ({activeCatalogTab.toUpperCase()})
              </span>
              <h2 className="text-lg font-extrabold font-display text-gray-900 mt-2">
                {activePdf.id ? `Edit ${activeCatalogTab} Ebook: ${activePdf.title}` : `Publish New ${activeCatalogTab}`}
              </h2>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 text-xs text-rose-700">
                ⚠️ {error}
              </div>
            )}

            <div className="space-y-4">
              
              {/* Grid 1: Basic Titles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Ebook Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. KCET Option Entry preference list"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Subtitle / Highlight</label>
                  <input
                    type="text"
                    placeholder="e.g. 100% seat optimization list"
                    value={formSubtitle}
                    onChange={(e) => setFormSubtitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Description & Core Inclusions *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Details of cutoff ranks covered, bonds constraints, round 1 choices..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none resize-none leading-relaxed"
                ></textarea>
              </div>

              {/* Grid 2: Course & Category Targets */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Target Course</label>
                  <select
                    value={formCourse}
                    onChange={(e) => setFormCourse(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none font-semibold"
                  >
                    <option value="MBBS">MBBS</option>
                    <option value="BDS">BDS</option>
                    <option value="BAMS">BAMS</option>
                    <option value="Veterinary">Veterinary</option>
                    <option value="Pharmacy">Pharmacy</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Ebook Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none font-semibold"
                  >
                    <option value="Syllabus">Syllabus Tracker</option>
                    <option value="Cutoff">Closing Cutoff</option>
                    <option value="Option Entry">Choice preference sheets</option>
                    <option value="Bond Policy">Bond policy summary</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Storage Filename Path *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. kcet-mbbs-guide-v2.pdf or https://drive.google.com/file/d/.../view"
                    value={formStoragePath}
                    onChange={(e) => setFormStoragePath(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none font-mono"
                  />
                  <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">
                    Enter local filename OR paste a Google Drive share link. Students will download/view this file directly.
                  </span>
                </div>
              </div>

              {/* Google Drive View Link */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Google Drive View Link (Enable view-only PDF)</label>
                <input
                  type="text"
                  placeholder="e.g. https://drive.google.com/file/d/.../view?usp=sharing"
                  value={formDriveViewLink}
                  onChange={(e) => setFormDriveViewLink(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none font-mono"
                />
                <span className="text-[9px] text-gray-400 font-semibold block mt-0.5">
                  Paste the Google Drive link with "Anyone with link can view" permission enabled. Students will be able to read this free ebook directly online.
                </span>
              </div>

              {/* Grid 3: Pricing (Visible only for non-free tabs) */}
              {activeCatalogTab !== 'free' && (
                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-2xl border border-gray-100">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider">Selling Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={formPrice}
                      onChange={(e) => setFormPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider">Original Price (Before Discount)</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={formOldPrice}
                      onChange={(e) => setFormOldPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* BUNDLING CHECKLIST SELECTION: ONLY visible in PDF Bundles tab */}
              {activeCatalogTab === 'bundle' && (
                <div className="space-y-2 bg-indigo-50/40 p-4 rounded-2xl border border-indigo-100">
                  <div>
                    <label className="text-[10px] font-black text-indigo-900 uppercase tracking-wider block">Bundle Included PDF Ebooks *</label>
                    <span className="text-[9px] text-gray-400 font-semibold block mt-0.5">Check which single ebooks are included in this bundle</span>
                  </div>

                  <div className="max-h-36 overflow-y-auto space-y-1 pr-2">
                    {pdfs.filter(p => p.type !== 'bundle').map(p => {
                      const isIncluded = formPdfsIncluded.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleTogglePdfInclusion(p.id)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-[11px] font-bold flex items-center justify-between transition cursor-pointer ${
                            isIncluded ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-100'
                          }`}
                        >
                          <span>{p.title} ({p.course})</span>
                          <span className="font-mono text-[10px]">₹{p.price}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Meta tags and thumbnail */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Cover Image Thumbnail URL</label>
                  <input
                    type="text"
                    required
                    placeholder="https://images.unsplash.com/... or https://drive.google.com/file/d/.../view"
                    value={formThumbnail}
                    onChange={(e) => setFormThumbnail(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
                  />
                  <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">
                    Standard web URL OR paste a Google Drive share link. It resolves automatically.
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Preview Images (Comma-separated URLs)</label>
                  <input
                    type="text"
                    placeholder="https://image1.jpg, https://image2.jpg"
                    value={formPreviewImages}
                    onChange={(e) => setFormPreviewImages(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
                  />
                </div>
              </div>

              {/* SEO and Tags (Prompt 2 spec) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-3xl border border-gray-100/50">
                <div className="space-y-1 md:col-span-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Display Order</label>
                  <input
                    type="number"
                    min={1}
                    value={formDisplayOrder}
                    onChange={(e) => setFormDisplayOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">SEO Title Override</label>
                  <input
                    type="text"
                    placeholder="Optimized meta title tag..."
                    value={formSeoTitle}
                    onChange={(e) => setFormSeoTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1 md:col-span-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">SEO Meta Description Tag</label>
                  <input
                    type="text"
                    placeholder="Short SEO metadata listing summary..."
                    value={formSeoDesc}
                    onChange={(e) => setFormSeoDesc(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1 md:col-span-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Filter Tags (Comma Separated)</label>
                  <input
                    type="text"
                    placeholder="Syllabus, Cutoff, NEET UG"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Status & Options checkboxes */}
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                
                {/* Status selector */}
                <div className="space-y-1 flex-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Status State</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none"
                  >
                    <option value="published">Published (Live on portal)</option>
                    <option value="draft">Draft (Private draft)</option>
                    <option value="archived">Archived (Hide from catalog)</option>
                  </select>
                </div>

                {/* Attributes toggles */}
                <div className="flex flex-col justify-end space-y-2 shrink-0">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="formFeatured"
                      checked={formFeatured}
                      onChange={(e) => setFormFeatured(e.target.checked)}
                      className="h-4.5 w-4.5 text-blue-600 border-gray-300 rounded"
                    />
                    <label htmlFor="formFeatured" className="text-xs font-bold text-slate-800 cursor-pointer">
                      Featured Homepage Ebook
                    </label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="formBestSeller"
                      checked={formBestSeller}
                      onChange={(e) => setFormBestSeller(e.target.checked)}
                      className="h-4.5 w-4.5 text-blue-600 border-gray-300 rounded"
                    />
                    <label htmlFor="formBestSeller" className="text-xs font-bold text-slate-800 cursor-pointer">
                      Flag as Best Seller
                    </label>
                  </div>
                </div>

              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-3 border-t border-gray-50">
              <button
                type="button"
                onClick={() => setActivePdf(null)}
                className="flex-1 py-2.5 rounded-full border border-gray-200 text-gray-500 font-bold text-xs cursor-pointer"
              >
                Close Drawer
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-full shadow-xs cursor-pointer"
              >
                Save Catalog Item
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= Delete Guide Confirmation Modal ================= */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl text-center">
            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center text-xl mx-auto">
              ⚠️
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-950 text-sm">Delete listed Guide?</h3>
              <p className="text-xs text-slate-500 leading-normal">
                Are you sure you want to permanently delete this guide from the website directory? This will remove all student access.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-1.5 border border-slate-200 rounded-lg text-slate-600 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (!user) return;
                  const currentPdf = pdfs.find(p => p.id === deleteId);
                  const moduleKey = currentPdf?.type === 'bundle' ? 'pdf_bundles' : 'pdf_products';
                  const result = await dbService.proposeOrApplyUpdate(
                    moduleKey,
                    `Delete listed Guide: ${currentPdf?.title || 'Unknown'}`,
                    currentPdf,
                    null,
                    user,
                    () => dbService.deletePDF(deleteId)
                  );

                  if (result.status === 'pending_approval') {
                    alert('Proposal submitted! Your listed guide deletion request has been held as a draft pending Super Admin approval.');
                  }

                  setDeleteId(null);
                  loadPDFs();
                }}
                className="flex-1 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
