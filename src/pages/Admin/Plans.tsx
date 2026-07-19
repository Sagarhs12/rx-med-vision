import React, { useEffect, useState } from 'react';
import { 
  ClipboardList, Search, Plus, Edit, Trash2, X, Check, CheckCircle, 
  HelpCircle, AlertCircle, RefreshCw
} from 'lucide-react';
import { dbService } from '../../services/db';
import { CounsellingPlan } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export const Plans: React.FC = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState<CounsellingPlan[]>([]);
  const [loading, setLoading] = useState(true);

  // Form modal editing states
  const [activePlan, setActivePlan] = useState<Partial<CounsellingPlan> | null>(null);
  const [formName, setFormName] = useState('');
  const [formBadge, setFormBadge] = useState('');
  const [formPrice, setFormPrice] = useState(0);
  const [formIncluded, setFormIncluded] = useState('');
  const [formExcluded, setFormExcluded] = useState('');
  const [formBestFor, setFormBestFor] = useState('');
  const [formDisplayOrder, setFormDisplayOrder] = useState(1);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const loadPlans = async () => {
    const data = await dbService.getPlans();
    setPlans(data);
    setLoading(false);
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const handleAddClick = () => {
    setActivePlan({}); // Create flag
    setFormName('');
    setFormBadge('');
    setFormPrice(99);
    setFormIncluded('10-minute phone call with coordinator\nEligibility review');
    setFormExcluded('Personalized preference sheet locking\n24/7 dedicated Whatsapp support');
    setFormBestFor('Students targeting basic clarification');
    setFormDisplayOrder(plans.length + 1);
    setError('');
  };

  const handleEditClick = (p: CounsellingPlan) => {
    setActivePlan(p);
    setFormName(p.name);
    setFormBadge(p.badge || '');
    setFormPrice(p.price);
    setFormIncluded((p.included_features || []).join('\n'));
    setFormExcluded((p.excluded_features || []).join('\n'));
    setFormBestFor(p.best_for || '');
    setFormDisplayOrder(p.display_order || 1);
    setError('');
  };

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formName.trim()) return setError('Please enter a plan name.');
    if (formPrice < 0) return setError('Price cannot be a negative number.');

    const parsedIncluded = formIncluded.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const parsedExcluded = formExcluded.split('\n').map(l => l.trim()).filter(l => l.length > 0);

    const planPayload = {
      name: formName,
      badge: formBadge,
      price: formPrice,
      included_features: parsedIncluded,
      excluded_features: parsedExcluded,
      best_for: formBestFor,
      display_order: Number(formDisplayOrder)
    };

    try {
      if (!user) return setError('Not authenticated.');

      const isEdit = activePlan && activePlan.id;
      const targetPlan = isEdit ? { ...activePlan, ...planPayload } as CounsellingPlan : planPayload as CounsellingPlan;

      const result = await dbService.proposeOrApplyUpdate(
        'counselling_plans',
        isEdit ? `Update Counselling Plan: ${formName}` : `Create Counselling Plan: ${formName}`,
        isEdit ? activePlan : null,
        targetPlan,
        user,
        () => isEdit ? dbService.updatePlan(activePlan!.id!, targetPlan) : dbService.createPlan(planPayload)
      );

      if (result.status === 'pending_approval') {
        alert('Proposal submitted! Your plan tier modifications are held as a draft pending Super Admin approval.');
      }

      setActivePlan(null);
      loadPlans();
    } catch (err: any) {
      setError(err.message || 'Error occurred while saving plan.');
    }
  };

  const handleDelete = async (id: string) => {
    if (user?.role === 'super_admin') {
      try {
        const currentPlan = plans.find(p => p.id === id);
        await dbService.proposeOrApplyUpdate(
          'counselling_plans',
          `Delete Counselling Plan: ${currentPlan?.name || 'Unknown'}`,
          currentPlan,
          null,
          user,
          () => dbService.deletePlan(id)
        );
        loadPlans();
      } catch (err) {
        console.error('Error deleting plan:', err);
      }
    } else {
      setDeleteId(id);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black font-display text-gray-900 flex items-center space-x-2">
            <span>📋</span>
            <span>Counselling Plans Tiers</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Build, edit, reorder, or delete high-precision support tiers offered on the public homepage.
          </p>
        </div>

        <button
          onClick={handleAddClick}
          className="px-5 py-2.5 rounded-full bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow flex items-center space-x-1.5 cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Create New Plan</span>
        </button>
      </div>

      {/* Grid of existing plans */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Fetching pricing templates...</div>
      ) : plans.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((p) => (
            <div 
              key={p.id} 
              className="bg-white border border-gray-100 rounded-3xl p-6 shadow-3xs flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono text-gray-400 font-bold">Priority Order: {p.display_order}</span>
                    <h3 className="font-extrabold text-gray-900 text-base sm:text-lg">{p.name}</h3>
                  </div>
                  {p.badge && (
                    <span className="bg-blue-50 text-blue-700 text-[10px] font-black uppercase px-2 py-0.5 rounded">
                      {p.badge}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline mt-2">
                  <span className="text-2xl font-black text-blue-900 font-display">₹{p.price.toLocaleString('en-IN')}</span>
                  <span className="text-gray-400 text-[11px] ml-1.5">one-time</span>
                </div>

                <p className="text-xs text-gray-500 italic">Best for: {p.best_for}</p>

                <div className="space-y-2 border-t border-gray-50 pt-3">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Features ({p.included_features.length})</p>
                  <ul className="space-y-1.5 max-h-[140px] overflow-y-auto no-scrollbar">
                    {p.included_features.slice(0, 3).map((feat, i) => (
                      <li key={i} className="flex items-center text-[11px] text-gray-600">
                        <Check className="h-3.5 w-3.5 text-emerald-500 mr-1.5 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </li>
                    ))}
                    {p.included_features.length > 3 && (
                      <li className="text-[10px] text-blue-600 font-bold pl-5">
                        + {p.included_features.length - 3} more features
                      </li>
                    )}
                  </ul>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 border-t border-gray-50 pt-4">
                <button
                  onClick={() => handleEditClick(p)}
                  className="flex-1 py-2 rounded-full border border-gray-100 text-gray-600 hover:text-blue-700 hover:border-blue-600 font-bold text-xs shadow-3xs transition cursor-pointer flex items-center justify-center space-x-1"
                >
                  <Edit className="h-3.5 w-3.5" />
                  <span>Edit Plan</span>
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-full transition cursor-pointer"
                  title="Delete plan"
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-dashed border-gray-200 rounded-3xl space-y-4 max-w-xl mx-auto p-8 shadow-3xs">
          <AlertCircle className="h-10 w-10 text-gray-300 mx-auto" />
          <h3 className="text-lg font-bold font-display text-gray-800">No Plans Configured</h3>
          <p className="text-xs text-gray-500">
            Create your very first counselling mentorship pricing plan to display them on the landing portal page!
          </p>
          <button onClick={handleAddClick} className="px-5 py-2 rounded-full bg-blue-700 text-white font-bold text-xs">
            Create Plan Now
          </button>
        </div>
      )}

      {/* Plans CRUD Form Backdrop Drawer */}
      {activePlan && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form 
            onSubmit={handleSaveSubmit} 
            className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto no-scrollbar"
          >
            <button 
              type="button"
              onClick={() => setActivePlan(null)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="border-b border-gray-100 pb-3">
              <span className="text-[10px] font-black uppercase tracking-widest bg-blue-50 text-blue-800 px-2.5 py-0.5 rounded">
                Plan Designer
              </span>
              <h2 className="text-lg font-extrabold font-display text-gray-900 mt-2">
                {activePlan.id ? `Edit Plan: ${activePlan.name}` : 'Create New Counselling Plan'}
              </h2>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 text-xs text-rose-700">
                ⚠️ {error}
              </div>
            )}

            <div className="space-y-4">
              {/* Plan Name */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-500 uppercase">Plan Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Guided Support"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50/50 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Badge */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500 uppercase">Badge Label</label>
                  <input
                    type="text"
                    placeholder="e.g. Popular, Elite"
                    value={formBadge}
                    onChange={(e) => setFormBadge(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50/50 focus:outline-none"
                  />
                </div>

                {/* Price */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500 uppercase">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50/50 focus:outline-none"
                  />
                </div>
              </div>

              {/* Best For */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-500 uppercase">Best For (Short summary) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. State-quota aspirants looking for clear roadmaps"
                  value={formBestFor}
                  onChange={(e) => setFormBestFor(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
                />
              </div>

              {/* Display Order */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-500 uppercase">Display Priority Order (Sizing)</label>
                <input
                  type="number"
                  min={1}
                  value={formDisplayOrder}
                  onChange={(e) => setFormDisplayOrder(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
                />
              </div>

              {/* Inclusions */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold text-gray-500 uppercase">
                  <span>Included Features</span>
                  <span className="text-emerald-600 font-normal capitalize">One feature per line</span>
                </div>
                <textarea
                  rows={4}
                  required
                  value={formIncluded}
                  onChange={(e) => setFormIncluded(e.target.value)}
                  placeholder="e.g.&#10;10 Minute Phone Call&#10;Unlimited counseling logs"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none resize-none font-sans"
                ></textarea>
              </div>

              {/* Exclusions */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold text-gray-500 uppercase">
                  <span>Excluded Features</span>
                  <span className="text-red-500 font-normal capitalize">One feature per line</span>
                </div>
                <textarea
                  rows={3}
                  value={formExcluded}
                  onChange={(e) => setFormExcluded(e.target.value)}
                  placeholder="e.g.&#10;Direct zoom calls with founder"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none resize-none font-sans"
                ></textarea>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-3">
              <button
                type="button"
                onClick={() => setActivePlan(null)}
                className="flex-1 py-2.5 rounded-full border border-gray-200 text-gray-500 font-bold text-xs"
              >
                Close Drawer
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-full shadow-xs cursor-pointer"
              >
                Save Tiers
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Plan Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl text-center">
            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center text-xl mx-auto">
              ⚠️
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-950 text-sm">Delete Counselling Plan?</h3>
              <p className="text-xs text-slate-500 leading-normal">
                Are you sure you want to permanently delete this counselling mentorship plan? Any student booking references will lose their pricing assignments.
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
                  const currentPlan = plans.find(p => p.id === deleteId);
                  const result = await dbService.proposeOrApplyUpdate(
                    'counselling_plans',
                    `Delete Counselling Plan: ${currentPlan?.name || 'Unknown'}`,
                    currentPlan,
                    null,
                    user,
                    () => dbService.deletePlan(deleteId)
                  );

                  if (result.status === 'pending_approval') {
                    alert('Proposal submitted! Your plan deletion request has been held as a draft pending Super Admin approval.');
                  }

                  setDeleteId(null);
                  loadPlans();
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
