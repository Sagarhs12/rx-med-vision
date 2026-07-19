import React, { useState, useEffect } from 'react';
import { 
  HardDrive, Plus, Folder, FileText, Search, Grid, List, Trash2, 
  Download, Copy, RefreshCw, Eye, CornerDownRight, AlertCircle, 
  FolderPlus, Edit3, ArrowLeft, Check, Link2, UploadCloud
} from 'lucide-react';
import { dbService } from '../../services/db';

interface StorageFile {
  id: string;
  name: string;
  folder: string;
  size: string; // e.g. "2.4 MB"
  bytes: number;
  mime_type: string;
  url: string;
  created_at: string;
}

const DEFAULT_FILES: StorageFile[] = [
  {
    id: 'f_1',
    name: 'NEET_UG_2025_Choice_Filling_Matrix.pdf',
    folder: 'preferences',
    size: '1.8 MB',
    bytes: 1887436,
    mime_type: 'application/pdf',
    url: 'https://rxmedvision.com/storage/preferences/NEET_UG_2025_Choice_Filling_Matrix.pdf',
    created_at: '2026-05-12T14:24:00.000Z'
  },
  {
    id: 'f_2',
    name: 'KCET_Engineering_Medical_Bond_Form.pdf',
    folder: 'syllabus',
    size: '840 KB',
    bytes: 860160,
    mime_type: 'application/pdf',
    url: 'https://rxmedvision.com/storage/syllabus/KCET_Engineering_Medical_Bond_Form.pdf',
    created_at: '2026-06-01T10:15:00.000Z'
  },
  {
    id: 'f_3',
    name: 'banner_neet_results_congratulations.jpg',
    folder: 'banners',
    size: '1.2 MB',
    bytes: 1258291,
    mime_type: 'image/jpeg',
    url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=600',
    created_at: '2026-06-18T08:30:00.000Z'
  },
  {
    id: 'f_4',
    name: 'AIIMS_Delhi_Expected_Cutoffs_NEET_UG_2026.pdf',
    folder: 'cutoffs',
    size: '2.9 MB',
    bytes: 3040870,
    mime_type: 'application/pdf',
    url: 'https://rxmedvision.com/storage/cutoffs/AIIMS_Delhi_Expected_Cutoffs_NEET_UG_2026.pdf',
    created_at: '2026-07-01T12:00:00.000Z'
  },
  {
    id: 'f_5',
    name: 'Karnataka_State_Quota_MBBS_BDS_Fee_Structure.pdf',
    folder: 'preferences',
    size: '3.1 MB',
    bytes: 3250585,
    mime_type: 'application/pdf',
    url: 'https://rxmedvision.com/storage/preferences/Karnataka_State_Quota_MBBS_BDS_Fee_Structure.pdf',
    created_at: '2026-07-10T09:12:00.000Z'
  }
];

const DEFAULT_FOLDERS = ['preferences', 'syllabus', 'cutoffs', 'banners', 'announcements'];

export const Storage: React.FC = () => {
  const [files, setFiles] = useState<StorageFile[]>([]);
  const [folders, setFolders] = useState<string[]>([]);
  const [currentFolder, setCurrentFolder] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Form states
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [dragActive, setDragActive] = useState(false);
  
  // File operations
  const [renamingFile, setRenamingFile] = useState<StorageFile | null>(null);
  const [newName, setNewName] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadStorage = () => {
    setLoading(true);
    // Persist in localStorage to survive restarts
    const storedFiles = localStorage.getItem('rxmed_storage_files');
    const storedFolders = localStorage.getItem('rxmed_storage_folders');

    if (storedFiles) {
      setFiles(JSON.parse(storedFiles));
    } else {
      setFiles(DEFAULT_FILES);
      localStorage.setItem('rxmed_storage_files', JSON.stringify(DEFAULT_FILES));
    }

    if (storedFolders) {
      setFolders(JSON.parse(storedFolders));
    } else {
      setFolders(DEFAULT_FOLDERS);
      localStorage.setItem('rxmed_storage_folders', JSON.stringify(DEFAULT_FOLDERS));
    }
    setLoading(false);
  };

  useEffect(() => {
    loadStorage();
  }, []);

  const saveFiles = (updatedFiles: StorageFile[]) => {
    setFiles(updatedFiles);
    localStorage.setItem('rxmed_storage_files', JSON.stringify(updatedFiles));
  };

  const saveFolders = (updatedFolders: string[]) => {
    setFolders(updatedFolders);
    localStorage.setItem('rxmed_storage_folders', JSON.stringify(updatedFolders));
  };

  // Stats Calculations
  const totalUsedBytes = files.reduce((acc, f) => acc + f.bytes, 0);
  const usedSizeString = (totalUsedBytes / (1024 * 1024)).toFixed(1) + " MB";
  const usedPercent = Math.min(Math.round((totalUsedBytes / (100 * 1024 * 1024)) * 100), 100); // 100 MB limit simulation

  // Folder creation
  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFolder = newFolderName.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!cleanFolder) return alert('Invalid folder name.');
    if (folders.includes(cleanFolder)) return alert('Folder already exists.');

    const updated = [...folders, cleanFolder];
    saveFolders(updated);
    setNewFolderName('');
    setShowFolderModal(false);
    dbService.logActivity('Create Storage Folder', 'Storage Management', null, { folder: cleanFolder });
  };

  // Upload handler simulation
  const handleUploadFileSimulation = (fileName: string, mime: string, sizeBytes: number) => {
    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev === null) return null;
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            const folderDest = currentFolder === 'all' ? 'preferences' : currentFolder;
            const newFile: StorageFile = {
              id: 'f_upload_' + Math.random().toString(36).substring(2, 9),
              name: fileName,
              folder: folderDest,
              size: (sizeBytes / (1024 * 1024)).toFixed(1) + " MB",
              bytes: sizeBytes,
              mime_type: mime,
              url: `https://rxmedvision.com/storage/${folderDest}/${fileName}`,
              created_at: new Date().toISOString()
            };
            const updated = [...files, newFile];
            saveFiles(updated);
            setUploadProgress(null);
            dbService.logActivity('Upload File to Storage', 'Storage Management', null, newFile);
          }, 300);
          return 100;
        }
        return prev + 30;
      });
    }, 150);
  };

  // File Upload Drop Handler
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      handleUploadFileSimulation(file.name, file.type, file.size);
    }
  };

  const handleFileSelectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      handleUploadFileSimulation(file.name, file.type, file.size);
    }
  };

  // Clipboard copies
  const copyLinkToClipboard = (file: StorageFile) => {
    navigator.clipboard.writeText(file.url);
    setCopiedId(file.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Delete File
  const handleDeleteFile = (id: string) => {
    const deleted = files.find(f => f.id === id);
    const updated = files.filter(f => f.id !== id);
    saveFiles(updated);
    dbService.logActivity('Delete Storage File', 'Storage Management', deleted, null);
  };

  // Rename File
  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingFile || !newName.trim()) return;

    const oldVal = { ...renamingFile };
    const updated = files.map(f => {
      if (f.id === renamingFile.id) {
        return { ...f, name: newName.trim() };
      }
      return f;
    });

    saveFiles(updated);
    setRenamingFile(null);
    setNewName('');
    dbService.logActivity('Rename Storage File', 'Storage Management', oldVal, { id: oldVal.id, name: newName.trim() });
  };

  // Filters logic
  const filteredFiles = files.filter(f => {
    const matchesFolder = currentFolder === 'all' || f.folder === currentFolder;
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFolder && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black font-display text-gray-900 flex items-center space-x-2">
            <span>💽</span>
            <span>Cloud Storage & Buckets</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Browse bucket asset folder hierarchies, copy public file URLs, upload college fee lists, or sync PDF syllabus.
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => setShowFolderModal(true)}
            className="px-4 py-2 border border-gray-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
          >
            <FolderPlus className="h-4 w-4 text-gray-500" />
            <span>New Folder</span>
          </button>

          <label className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 cursor-pointer shadow-3xs">
            <UploadCloud className="h-4 w-4" />
            <span>Upload File</span>
            <input 
              type="file" 
              className="hidden" 
              onChange={handleFileSelectChange}
            />
          </label>
        </div>
      </div>

      {/* Storage Size Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-3xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-4 space-y-1 shrink-0">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center">
            <HardDrive className="h-3 w-3 mr-1 text-slate-400" /> Storage Capacity Utilization
          </p>
          <h3 className="text-2xl font-black">{usedSizeString} <span className="text-sm text-slate-400 font-bold">of 100.0 MB Limit</span></h3>
        </div>

        <div className="md:col-span-8 space-y-2">
          <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-700">
            <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${usedPercent}%` }}></div>
          </div>
          <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
            <span>{files.length} Saved File Assets</span>
            <span>{usedPercent}% Filled</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Folders, Right Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Folder Rails */}
        <div className="lg:col-span-3 space-y-3 shrink-0">
          <div className="bg-white border border-gray-100 p-4 rounded-3xl shadow-3xs">
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-3">Folders</p>
            <div className="space-y-1">
              <button
                onClick={() => setCurrentFolder('all')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-between transition cursor-pointer ${
                  currentFolder === 'all'
                    ? 'bg-blue-50/50 text-blue-800'
                    : 'text-gray-600 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center"><Folder className="h-4 w-4 mr-2 shrink-0 text-blue-600" /> All Directories</span>
                <span className="px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded text-[9px] font-bold font-mono">{files.length}</span>
              </button>

              {folders.map(folder => {
                const count = files.filter(f => f.folder === folder).length;
                return (
                  <button
                    key={folder}
                    onClick={() => setCurrentFolder(folder)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition capitalize cursor-pointer ${
                      currentFolder === folder
                        ? 'bg-blue-50/50 text-blue-800 font-extrabold'
                        : 'text-gray-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center"><Folder className="h-4 w-4 mr-2 shrink-0 text-gray-400" /> {folder}</span>
                    <span className="px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded text-[9px] font-bold font-mono">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: File Explorer View */}
        <div className="lg:col-span-9 space-y-4">
          
          {/* Filtering bar */}
          <div className="bg-white border border-gray-100 p-4 rounded-3xl shadow-3xs flex flex-col sm:flex-row justify-between gap-4 items-center">
            
            {/* Search Input */}
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search storage files..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
              />
            </div>

            {/* Layout view controls */}
            <div className="flex items-center space-x-2 self-end sm:self-auto shrink-0">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition border cursor-pointer ${
                  viewMode === 'grid' ? 'bg-slate-900 border-slate-900 text-white' : 'border-gray-200 text-gray-600'
                }`}
                title="Grid layout"
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition border cursor-pointer ${
                  viewMode === 'list' ? 'bg-slate-900 border-slate-900 text-white' : 'border-gray-200 text-gray-600'
                }`}
                title="List layout"
              >
                <List className="h-4 w-4" />
              </button>
            </div>

          </div>

          {/* Upload Progress Overlay */}
          {uploadProgress !== null && (
            <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-center justify-between text-xs font-bold text-blue-800 animate-pulse">
              <span className="flex items-center">
                <UploadCloud className="h-4 w-4 mr-2 text-blue-600" />
                Simulating secure cloud validation and bucket upload...
              </span>
              <span className="font-mono">{uploadProgress}%</span>
            </div>
          )}

          {/* Drag & Drop Target Panel */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-3xl p-6 transition flex flex-col items-center justify-center text-center text-xs text-gray-400 ${
              dragActive 
                ? 'border-blue-500 bg-blue-50/20 text-blue-800 font-semibold' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <UploadCloud className="h-8 w-8 mb-2 text-gray-300 shrink-0" />
            <p className="font-semibold text-gray-600">Drag & drop files here to upload instantly</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Supports PDF syllabus guides, JPEG/PNG thumbnails, college logs (Max 10MB)</p>
          </div>

          {/* Core Files Listing */}
          {loading ? (
            <div className="text-center py-12 text-gray-400">Opening secure buckets...</div>
          ) : filteredFiles.length > 0 ? (
            viewMode === 'grid' ? (
              
              /* GRID VIEW LAYOUT */
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredFiles.map(file => (
                  <div 
                    key={file.id} 
                    className="bg-white border border-gray-100 p-4 rounded-3xl shadow-3xs flex flex-col justify-between space-y-4 hover:shadow-2xs transition"
                  >
                    <div className="space-y-2">
                      {/* Icon & Extension Badge */}
                      <div className="flex justify-between items-start">
                        <div className="p-3 bg-slate-50 text-slate-700 rounded-xl">
                          <FileText className="h-5 w-5 shrink-0" />
                        </div>
                        <span className="px-1.5 py-0.5 bg-gray-50 text-gray-400 rounded text-[9px] font-bold font-mono">
                          {file.mime_type.split('/')[1] || 'FILE'}
                        </span>
                      </div>

                      {/* File Details */}
                      <div>
                        <p 
                          className="font-extrabold text-slate-900 text-xs line-clamp-2 break-all cursor-pointer hover:text-blue-700"
                          onClick={() => { setRenamingFile(file); setNewName(file.name); }}
                          title="Click to rename"
                        >
                          {file.name}
                        </p>
                        <p className="text-[9px] text-gray-400 capitalize font-bold mt-1">In folder: {file.folder} • Size: {file.size}</p>
                      </div>
                    </div>

                    {/* Operational options */}
                    <div className="flex justify-between items-center border-t border-gray-50 pt-3">
                      <button
                        onClick={() => copyLinkToClipboard(file)}
                        className={`text-[10px] font-bold flex items-center px-2 py-1 rounded-lg transition cursor-pointer ${
                          copiedId === file.id 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : 'text-gray-500 hover:bg-slate-50'
                        }`}
                      >
                        {copiedId === file.id ? <Check className="h-3 w-3 mr-1 shrink-0" /> : <Link2 className="h-3 w-3 mr-1 shrink-0" />}
                        <span>{copiedId === file.id ? 'Copied URL!' : 'Copy Link'}</span>
                      </button>

                      <div className="flex items-center space-x-1.5">
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 hover:bg-slate-50 text-slate-500 hover:text-slate-900 rounded-lg transition"
                          title="Open/Preview file"
                        >
                          <Eye className="h-4 w-4" />
                        </a>
                        <button
                          onClick={() => handleDeleteFile(file.id)}
                          className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition cursor-pointer"
                          title="Delete permanently"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            ) : (
              
              /* LIST VIEW LAYOUT */
              <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead className="bg-slate-900 text-slate-200 uppercase font-mono tracking-wider text-[10px]">
                      <tr>
                        <th className="px-5 py-3.5">Filename</th>
                        <th className="px-5 py-3.5">Folder</th>
                        <th className="px-5 py-3.5">Size</th>
                        <th className="px-5 py-3.5">Registered</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredFiles.map(file => (
                        <tr key={file.id} className="hover:bg-slate-50/50 transition">
                          <td className="px-5 py-3">
                            <div className="flex items-center space-x-3 max-w-sm">
                              <FileText className="h-4.5 w-4.5 text-gray-400 shrink-0" />
                              <span 
                                className="font-extrabold text-slate-900 truncate hover:text-blue-700 cursor-pointer"
                                onClick={() => { setRenamingFile(file); setNewName(file.name); }}
                                title="Click to rename"
                              >
                                {file.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3 text-gray-500 font-bold capitalize">{file.folder}</td>
                          <td className="px-5 py-3 text-slate-700 font-mono text-xs">{file.size}</td>
                          <td className="px-5 py-3 text-gray-400 font-mono text-[11px]">{new Date(file.created_at).toLocaleDateString()}</td>
                          <td className="px-5 py-3 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => copyLinkToClipboard(file)}
                                className={`text-[10px] font-bold flex items-center px-2 py-1 rounded-lg transition cursor-pointer ${
                                  copiedId === file.id ? 'bg-emerald-50 text-emerald-700' : 'text-gray-500 hover:bg-slate-50'
                                }`}
                              >
                                {copiedId === file.id ? <Check className="h-3.5 w-3.5 mr-0.5 shrink-0" /> : <Link2 className="h-3.5 w-3.5 mr-0.5 shrink-0" />}
                                <span>{copiedId === file.id ? 'Copied!' : 'Copy'}</span>
                              </button>
                              <a
                                href={file.url}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1 hover:bg-slate-50 text-slate-500 rounded"
                              >
                                <Eye className="h-4 w-4" />
                              </a>
                              <button
                                onClick={() => handleDeleteFile(file.id)}
                                className="p-1 hover:bg-red-50 text-red-500 rounded cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          ) : (
            <div className="text-center py-16 bg-white border border-gray-100 rounded-3xl text-gray-400">
              No cloud assets registered in this folder yet. Use drag-drop or file upload to populate.
            </div>
          )}

        </div>

      </div>

      {/* MODAL 1: Create Folder */}
      {showFolderModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-lg space-y-4">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">Create Directory Path</h3>
              <p className="text-[10px] text-gray-400">Set a specific path grouping college preferences, cutoffs or banners.</p>
            </div>

            <form onSubmit={handleCreateFolder} className="space-y-4">
              <input
                type="text"
                placeholder="e.g. mbbs-syllabus"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
                required
              />

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFolderModal(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  Create Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Rename File */}
      {renamingFile && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-lg space-y-4">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">Rename File Asset</h3>
              <p className="text-[10px] text-gray-400">Alter the identifier for this downloadable ebook / banner.</p>
            </div>

            <form onSubmit={handleRenameSubmit} className="space-y-4">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
                required
              />

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRenamingFile(null)}
                  className="px-4 py-2 border border-gray-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  Save Rename
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
