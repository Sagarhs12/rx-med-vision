import React, { useEffect, useState } from 'react';
import { 
  Youtube, Plus, Edit, Trash2, Check, ExternalLink, Play, 
  Settings, Radio, Sliders, Save, RefreshCw, Star, Info,
  Search, Eye, FileVideo, AlertTriangle
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { dbService } from '../../services/db';
import { YouTubeChannelInfo, YouTubeVideo } from '../../types';
import { resolveImageUrl, resolveVideoThumbnail } from '../../lib/drive';

export const YouTubeManager: React.FC = () => {
  const { user, hasPermission } = useAuth();
  
  // Tabs
  const [activeTab, setActiveTab] = useState<'videos' | 'channel'>('videos');
  
  // Data states
  const [channelInfo, setChannelInfo] = useState<YouTubeChannelInfo | null>(null);
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form states - Channel Info
  const [channelName, setChannelName] = useState('');
  const [channelUrl, setChannelUrl] = useState('');
  const [channelHandle, setChannelHandle] = useState('');
  const [channelId, setChannelId] = useState('');
  const [logo, setLogo] = useState('');
  const [banner, setBanner] = useState('');
  const [description, setDescription] = useState('');
  const [btnEnabled, setBtnEnabled] = useState(true);
  const [btnText, setBtnText] = useState('');
  const [btnColor, setBtnColor] = useState('');
  const [btnIcon, setBtnIcon] = useState('youtube');
  const [openNewTab, setOpenNewTab] = useState(true);

  // Form states - Videos modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<YouTubeVideo | null>(null);
  const [videoTitle, setVideoTitle] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [embedUrl, setEmbedUrl] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [videoDesc, setVideoDesc] = useState('');
  const [category, setCategory] = useState('General');
  const [tagsInput, setTagsInput] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isShort, setIsShort] = useState(false);
  const [status, setStatus] = useState<'draft' | 'published'>('published');
  const [displayOrder, setDisplayOrder] = useState(1);

  // Filter and Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const [notif, setNotif] = useState({ show: false, message: '', type: 'success' });

  const showNotification = (message: string, type: 'success' | 'warning' | 'error' = 'success') => {
    setNotif({ show: true, message, type });
    setTimeout(() => {
      setNotif(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const channel = await dbService.getYouTubeChannelInfo();
      const vids = await dbService.getYouTubeVideos();
      
      setChannelInfo(channel);
      setVideos(vids);

      // Populate channel form fields
      if (channel) {
        setChannelName(channel.channel_name);
        setChannelUrl(channel.channel_url);
        setChannelHandle(channel.channel_handle);
        setChannelId(channel.channel_id);
        setLogo(channel.logo);
        setBanner(channel.banner);
        setDescription(channel.description);
        setBtnEnabled(channel.btn_enabled);
        setBtnText(channel.btn_text);
        setBtnColor(channel.btn_color);
        setBtnIcon(channel.btn_icon);
        setOpenNewTab(channel.open_new_tab);
      }
    } catch (e) {
      console.error('Failed loading YouTube Manager data', e);
      showNotification('Error loading YouTube data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Check overall module view permissions
  const canView = hasPermission('youtube');
  const canEditChannel = hasPermission('youtube_management.change_channel_info');
  const canAddVideo = hasPermission('youtube_management.add_videos');
  const canEditVideo = hasPermission('youtube_management.edit_videos');
  const canDeleteVideo = hasPermission('youtube_management.delete_videos');

  if (!canView) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 p-6 rounded-2xl flex items-start space-x-3 max-w-xl mx-auto mt-12 shadow-xs">
        <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
        <div>
          <h2 className="font-bold text-sm">Access Denied</h2>
          <p className="text-xs text-red-600 mt-1">
            You do not have the required permissions to access the YouTube Management module. Please contact your Super Admin.
          </p>
        </div>
      </div>
    );
  }

  // Handle Channel Info Submission
  const handleSaveChannel = async () => {
    if (!channelInfo) return;
    if (!channelName || !channelUrl) {
      showNotification('Channel Name and Channel URL are required', 'error');
      return;
    }

    const proposed: YouTubeChannelInfo = {
      channel_name: channelName,
      channel_url: channelUrl,
      channel_handle: channelHandle,
      channel_id: channelId,
      logo,
      banner,
      description,
      btn_enabled: btnEnabled,
      btn_text: btnText,
      btn_color: btnColor || '#EF4444',
      btn_icon: btnIcon,
      open_new_tab: openNewTab
    };

    try {
      const result = await dbService.proposeOrApplyUpdate(
        'youtube_channel',
        'Update YouTube Channel Info',
        channelInfo,
        proposed,
        user!,
        async () => {
          return await dbService.updateYouTubeChannelInfo(proposed);
        }
      );

      if (result.status === 'pending_approval') {
        showNotification('Update submitted to Super Admin for approval workflow!', 'warning');
      } else {
        showNotification('YouTube Channel Info updated successfully!');
        setChannelInfo(result.data);
      }
    } catch (e) {
      showNotification('Failed updating YouTube Channel Info', 'error');
    }
  };

  // Helper to extract Embed and Thumbnail from raw YouTube URL
  const autoFillUrls = (rawUrl: string) => {
    setYoutubeUrl(rawUrl);
    if (!rawUrl) return;

    let vidId = '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=|shorts\/)([^#\&\?]*).*/;
    const match = rawUrl.match(regExp);
    if (match && match[2] && match[2].length === 11) {
      vidId = match[2];
    }

    if (vidId) {
      if (!embedUrl) setEmbedUrl(`https://www.youtube.com/embed/${vidId}`);
      if (!thumbnail) setThumbnail(`https://img.youtube.com/vi/${vidId}/hqdefault.jpg`);
    }
  };

  // Open Add Modal
  const openAddModal = () => {
    setEditingVideo(null);
    setVideoTitle('');
    setYoutubeUrl('');
    setEmbedUrl('');
    setThumbnail('');
    setVideoDesc('');
    setCategory('General');
    setTagsInput('Counselling, NEET UG');
    setIsFeatured(false);
    setIsPinned(false);
    setIsShort(false);
    setStatus('published');
    setDisplayOrder(videos.length + 1);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (vid: YouTubeVideo) => {
    setEditingVideo(vid);
    setVideoTitle(vid.title);
    setYoutubeUrl(vid.youtube_url);
    setEmbedUrl(vid.embed_url);
    setThumbnail(vid.thumbnail);
    setVideoDesc(vid.description);
    setCategory(vid.category || 'General');
    setTagsInput(vid.tags.join(', '));
    setIsFeatured(vid.featured);
    setIsPinned(vid.pinned);
    setIsShort(vid.is_short);
    setStatus(vid.status);
    setDisplayOrder(vid.display_order);
    setIsModalOpen(true);
  };

  // Save Video Handler
  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle || !youtubeUrl) {
      showNotification('Video Title and YouTube URL are required', 'error');
      return;
    }

    const parsedTags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
    const videoData: Omit<YouTubeVideo, 'id' | 'publish_date'> = {
      title: videoTitle,
      youtube_url: youtubeUrl,
      embed_url: embedUrl || `https://www.youtube.com/embed/${Math.random().toString(36).substring(7)}`,
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600',
      description: videoDesc,
      category,
      tags: parsedTags,
      featured: isFeatured,
      pinned: isPinned,
      is_short: isShort,
      status,
      display_order: Number(displayOrder)
    };

    try {
      if (editingVideo) {
        // Edit video proposal
        const fullVideo: YouTubeVideo = {
          ...videoData,
          id: editingVideo.id,
          publish_date: editingVideo.publish_date
        };

        const result = await dbService.proposeOrApplyUpdate(
          'youtube_videos',
          `Update Video: ${videoTitle}`,
          editingVideo,
          fullVideo,
          user!,
          async () => {
            return await dbService.updateYouTubeVideo(editingVideo.id, fullVideo);
          }
        );

        if (result.status === 'pending_approval') {
          showNotification('Proposed update submitted for Super Admin review!', 'warning');
        } else {
          showNotification('Video updated successfully!');
        }
      } else {
        // Create video proposal
        const result = await dbService.proposeOrApplyUpdate(
          'youtube_videos',
          `Add YouTube Video: ${videoTitle}`,
          null,
          videoData,
          user!,
          async () => {
            return await dbService.createYouTubeVideo(videoData);
          }
        );

        if (result.status === 'pending_approval') {
          showNotification('Proposed video submission submitted for Super Admin review!', 'warning');
        } else {
          showNotification('New YouTube Video added successfully!');
        }
      }

      setIsModalOpen(false);
      loadData();
    } catch (err) {
      showNotification('Error saving YouTube video', 'error');
    }
  };

  // Delete Video Handler
  const handleDeleteVideo = async (id: string, title: string) => {
    const isSuperAdmin = user?.role === 'super_admin';
    if (!isSuperAdmin) {
      if (!window.confirm(`Are you sure you want to delete the video: "${title}"?`)) return;
    }

    try {
      const vid = videos.find(v => v.id === id);
      const result = await dbService.proposeOrApplyUpdate(
        'youtube_videos',
        `Delete Video: ${title}`,
        vid,
        null,
        user!,
        async () => {
          return await dbService.deleteYouTubeVideo(id);
        }
      );

      if (result.status === 'pending_approval') {
        showNotification('Deletion request sent to Super Admin for approval workflow!', 'warning');
      } else {
        showNotification('Video deleted successfully!');
      }
      loadData();
    } catch (err) {
      showNotification('Error deleting video', 'error');
    }
  };

  // Filters logic
  const filteredVideos = videos.filter(vid => {
    const matchesSearch = vid.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vid.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vid.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || vid.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || vid.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const uniqueCategories = Array.from(new Set(videos.map(v => v.category)));

  return (
    <div className="space-y-6">
      
      {/* Toast notifications */}
      {notif.show && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-xl border shadow-xl flex items-center space-x-3 animate-slide-up ${
          notif.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
          notif.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800' :
          'bg-red-50 border-red-200 text-red-800'
        }`}>
          {notif.type === 'success' && <Check className="h-5 w-5 text-emerald-600" />}
          {notif.type === 'warning' && <AlertTriangle className="h-5 w-5 text-amber-600" />}
          {notif.type === 'error' && <Info className="h-5 w-5 text-red-600" />}
          <span className="text-xs font-semibold">{notif.message}</span>
        </div>
      )}

      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black font-display text-gray-900 flex items-center space-x-2">
            <span className="text-red-600"><Youtube className="h-7 w-7 fill-current" /></span>
            <span>YouTube Content Console</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Configure dynamic channel subscriptions, manage featured/pinned/latest counseling videos, shorts, and buttons.
          </p>
        </div>
        
        {activeTab === 'videos' && canAddVideo && (
          <button
            onClick={openAddModal}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center space-x-2 shadow-xs transition"
          >
            <Plus className="h-4 w-4" />
            <span>Add Video Content</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-200/60 p-1 rounded-xl max-w-xs shrink-0">
        <button
          onClick={() => setActiveTab('videos')}
          className={`flex-1 py-2 text-center rounded-lg text-xs font-bold transition ${
            activeTab === 'videos' ? 'bg-white text-gray-900 shadow-3xs' : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          YouTube Videos
        </button>
        <button
          onClick={() => setActiveTab('channel')}
          className={`flex-1 py-2 text-center rounded-lg text-xs font-bold transition ${
            activeTab === 'channel' ? 'bg-white text-gray-900 shadow-3xs' : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          Channel Info
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <RefreshCw className="h-8 w-8 text-red-600 animate-spin" />
        </div>
      ) : activeTab === 'channel' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Channel Form */}
          <div className="lg:col-span-8 bg-white border border-gray-100 rounded-2xl p-6 shadow-3xs space-y-5">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-sm font-black text-gray-900 flex items-center space-x-2">
                <Settings className="h-4 w-4 text-gray-400" />
                <span>Configure Channel Details & Call-To-Action</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Channel Name</label>
                <input
                  type="text"
                  disabled={!canEditChannel}
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-red-500 disabled:bg-gray-50 disabled:text-gray-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Channel Handle</label>
                <input
                  type="text"
                  disabled={!canEditChannel}
                  value={channelHandle}
                  onChange={(e) => setChannelHandle(e.target.value)}
                  placeholder="@yourchannel"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-red-500 disabled:bg-gray-50"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">YouTube URL</label>
                <input
                  type="text"
                  disabled={!canEditChannel}
                  value={channelUrl}
                  onChange={(e) => setChannelUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-red-500 disabled:bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Channel ID (Optional)</label>
                <input
                  type="text"
                  disabled={!canEditChannel}
                  value={channelId}
                  onChange={(e) => setChannelId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-red-500 disabled:bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Channel Logo URL</label>
                <input
                  type="text"
                  disabled={!canEditChannel}
                  value={logo}
                  onChange={(e) => setLogo(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-red-500 disabled:bg-gray-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Channel Description</label>
              <textarea
                rows={4}
                disabled={!canEditChannel}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-red-500 disabled:bg-gray-50"
              />
            </div>

            <div className="border-t border-gray-100 pt-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-gray-800">CTA Homepage Button</h3>
                  <p className="text-[10px] text-gray-500">Enable and customize the YouTube button displayed on the homepage.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={!canEditChannel}
                    checked={btnEnabled}
                    onChange={(e) => setBtnEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                </label>
              </div>

              {btnEnabled && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-in">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Button Text</label>
                    <input
                      type="text"
                      disabled={!canEditChannel}
                      value={btnText}
                      onChange={(e) => setBtnText(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-red-500 disabled:bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Button Background Color</label>
                    <div className="flex space-x-2">
                      <input
                        type="color"
                        disabled={!canEditChannel}
                        value={btnColor}
                        onChange={(e) => setBtnColor(e.target.value)}
                        className="h-8 w-10 border border-gray-200 rounded cursor-pointer disabled:bg-gray-50"
                      />
                      <input
                        type="text"
                        disabled={!canEditChannel}
                        value={btnColor}
                        onChange={(e) => setBtnColor(e.target.value)}
                        className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-xs uppercase disabled:bg-gray-50"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 pt-5">
                    <input
                      type="checkbox"
                      id="openNewTab"
                      disabled={!canEditChannel}
                      checked={openNewTab}
                      onChange={(e) => setOpenNewTab(e.target.checked)}
                      className="rounded border-gray-300 text-red-600 focus:ring-red-500 h-4 w-4 disabled:bg-gray-50"
                    />
                    <label htmlFor="openNewTab" className="text-xs text-gray-600">Open link in new tab</label>
                  </div>
                </div>
              )}
            </div>

            {canEditChannel && (
              <div className="flex justify-end pt-2">
                <button
                  onClick={handleSaveChannel}
                  className="px-5 py-2.5 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-xs font-bold flex items-center space-x-2 transition"
                >
                  <Save className="h-4 w-4" />
                  <span>Propose Channel Save</span>
                </button>
              </div>
            )}
          </div>

          {/* Sidebar preview */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-red-500 flex items-center space-x-1.5">
                <Radio className="h-3.5 w-3.5" />
                <span>Live Homepage Button Preview</span>
              </h3>
              
              <div className="mt-8 flex flex-col items-center text-center space-y-4">
                <div className="relative">
                  <img
                    src={logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200'}
                    alt="Channel Logo"
                    className="h-16 w-16 rounded-full border-2 border-red-500 object-cover"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-red-600 text-white p-1 rounded-full border border-slate-900">
                    <Youtube className="h-3 w-3 fill-current" />
                  </div>
                </div>
                
                <div>
                  <h4 className="font-bold text-sm tracking-tight">{channelName || 'RX MED VISION'}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{channelHandle || '@rxmedvision'}</p>
                </div>

                <p className="text-xs text-slate-300 line-clamp-3 px-2">
                  {description || 'Channel description goes here. It provides students details of what resources are published.'}
                </p>

                {btnEnabled && (
                  <button
                    style={{ backgroundColor: btnColor || '#EF4444' }}
                    className="w-full py-2.5 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition hover:opacity-90"
                  >
                    <Youtube className="h-4 w-4 fill-current" />
                    <span>{btnText || 'Subscribe for Alerts'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Filters */}
          <div className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-5 shadow-3xs flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search videos by title, tags, description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50/50 focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="flex gap-2 w-full md:w-auto shrink-0">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50/50 focus:outline-none"
              >
                <option value="all">All Categories</option>
                {uniqueCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50/50 focus:outline-none"
              >
                <option value="all">All Status</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          {/* Videos Grid */}
          {filteredVideos.length === 0 ? (
            <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-12 text-center">
              <FileVideo className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p className="text-xs text-gray-500 font-medium">No videos found matching your filters.</p>
              {canAddVideo && (
                <button
                  onClick={openAddModal}
                  className="mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold"
                >
                  Add Video
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
              {filteredVideos.map(vid => (
                <div key={vid.id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-3xs group flex flex-col justify-between">
                  <div>
                    {/* Thumbnail */}
                    <div className="relative aspect-video bg-gray-900 overflow-hidden">
                      <img
                        src={resolveVideoThumbnail(vid.thumbnail, vid.youtube_url || '')}
                        alt={vid.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=|shorts\/)([^#\&\?]*).*/;
                          const match = (vid.youtube_url || '').match(regExp);
                          const ytId = (match && match[2] && match[2].length === 11) ? match[2] : null;
                          if (ytId && !e.currentTarget.src.includes('hqdefault.jpg')) {
                            e.currentTarget.src = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
                          } else {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600';
                          }
                        }}
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                        <a
                          href={vid.youtube_url}
                          target="_blank"
                          referrerPolicy="no-referrer"
                          rel="noopener noreferrer"
                          className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-md transition transform scale-90 group-hover:scale-100"
                        >
                          <Play className="h-5 w-5 fill-current" />
                        </a>
                      </div>

                      {/* Overlays / Badges */}
                      <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
                        <span className="text-[9px] font-black uppercase tracking-wider text-white bg-slate-900/90 px-2 py-0.5 rounded border border-slate-800">
                          {vid.category}
                        </span>
                        {vid.pinned && (
                          <span className="text-[9px] font-black uppercase tracking-wider text-white bg-amber-600/90 px-2 py-0.5 rounded flex items-center space-x-1">
                            <Star className="h-2.5 w-2.5 fill-current" />
                            <span>Pinned (Latest)</span>
                          </span>
                        )}
                        {vid.featured && (
                          <span className="text-[9px] font-black uppercase tracking-wider text-white bg-blue-600/90 px-2 py-0.5 rounded">
                            Featured
                          </span>
                        )}
                        {vid.is_short && (
                          <span className="text-[9px] font-black uppercase tracking-wider text-white bg-red-600/90 px-2 py-0.5 rounded">
                            Short
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-2 right-2">
                        <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${
                          vid.status === 'published' 
                            ? 'bg-emerald-950 text-emerald-400 border-emerald-800' 
                            : 'bg-gray-950 text-gray-400 border-gray-800'
                        }`}>
                          {vid.status}
                        </span>
                      </div>
                    </div>

                    {/* Meta */}
                    <div className="p-4 space-y-2">
                      <h3 className="font-bold text-gray-900 text-xs sm:text-sm line-clamp-2 tracking-tight group-hover:text-red-600 transition">
                        {vid.title}
                      </h3>
                      <p className="text-[11px] text-gray-500 line-clamp-2">
                        {vid.description}
                      </p>

                      <div className="flex flex-wrap gap-1 pt-1">
                        {vid.tags.map(tag => (
                          <span key={tag} className="text-[9px] font-semibold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="border-t border-gray-100 px-4 py-2.5 bg-gray-50 flex justify-between items-center text-xs">
                    <span className="text-[10px] text-gray-500 font-black uppercase tracking-wider font-mono bg-white px-2 py-0.5 rounded border border-gray-150 shadow-3xs">
                      Order: {vid.display_order}
                    </span>

                    <div className="flex items-center space-x-1">
                      {canEditVideo && (
                        <button
                          onClick={() => openEditModal(vid)}
                          className="px-2.5 py-1.5 bg-white border border-gray-200 text-gray-700 hover:text-gray-900 hover:border-gray-300 hover:bg-gray-50 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center space-x-1 shadow-3xs transition cursor-pointer"
                          title="Edit Video"
                        >
                          <Edit className="h-3 w-3 text-gray-500" />
                          <span>Edit</span>
                        </button>
                      )}
                      
                      {(canDeleteVideo || canEditVideo) && (
                        <button
                          onClick={() => handleDeleteVideo(vid.id, vid.title)}
                          className="px-2.5 py-1.5 bg-red-50 border border-red-100 text-red-600 hover:text-white hover:bg-red-600 hover:border-red-600 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center space-x-1 shadow-3xs transition cursor-pointer"
                          title="Delete Video"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      )}

      {/* Video Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col justify-between max-h-[90vh]">
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-black font-display text-sm sm:text-base text-gray-900 flex items-center space-x-2">
                <Youtube className="h-5 w-5 text-red-600 fill-current" />
                <span>{editingVideo ? 'Edit YouTube Video Post' : 'Add New YouTube Video'}</span>
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-900 rounded-lg transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveVideo} className="p-6 overflow-y-auto space-y-4 text-xs">
              
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Video Title *</label>
                <input
                  type="text"
                  required
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  placeholder="Enter high-impact title"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">YouTube URL *</label>
                  <input
                    type="text"
                    required
                    value={youtubeUrl}
                    onChange={(e) => autoFillUrls(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-red-500"
                  />
                  <p className="text-[9px] text-gray-400 mt-0.5">Embed URL and Thumbnail are automatically generated from this URL!</p>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Embed URL (Auto)</label>
                  <input
                    type="text"
                    value={embedUrl}
                    onChange={(e) => setEmbedUrl(e.target.value)}
                    placeholder="https://www.youtube.com/embed/..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Thumbnail Image URL</label>
                  <input
                    type="text"
                    value={thumbnail}
                    onChange={(e) => setThumbnail(e.target.value)}
                    placeholder="https://img.youtube.com/vi/... or https://drive.google.com/file/d/.../view"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-red-500"
                  />
                  <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">
                    Standard web URL OR paste a Google Drive share link. It resolves automatically.
                  </span>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Display Order</label>
                  <input
                    type="number"
                    min="1"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="NEET, Choice filling, cutoffs"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Video Description</label>
                <textarea
                  rows={2}
                  value={videoDesc}
                  onChange={(e) => setVideoDesc(e.target.value)}
                  placeholder="Enter video brief"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="feat"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="rounded text-red-600 focus:ring-red-500 h-4 w-4"
                  />
                  <label htmlFor="feat" className="font-bold text-gray-700">Featured</label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="pin"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="rounded text-red-600 focus:ring-red-500 h-4 w-4"
                  />
                  <label htmlFor="pin" className="font-bold text-gray-700">Pin Pinned</label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="short"
                    checked={isShort}
                    onChange={(e) => setIsShort(e.target.checked)}
                    className="rounded text-red-600 focus:ring-red-500 h-4 w-4"
                  />
                  <label htmlFor="short" className="font-bold text-gray-700">Is Short</label>
                </div>

                <div>
                  <label className="block text-[9px] font-black uppercase tracking-wider text-gray-400 mb-0.5">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full border-gray-200 rounded text-xs py-1"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              {/* Actions */}
              <div className="border-t border-gray-100 pt-5 flex justify-between items-center">
                <div>
                  {editingVideo && (canDeleteVideo || canEditVideo) && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsModalOpen(false);
                        handleDeleteVideo(editingVideo.id, editingVideo.title);
                      }}
                      className="px-3.5 py-2 bg-red-50 border border-red-100 text-red-600 hover:text-white hover:bg-red-600 hover:border-red-600 rounded-xl text-xs font-black uppercase tracking-wider flex items-center space-x-1.5 shadow-3xs transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete Video</span>
                    </button>
                  )}
                </div>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 font-bold text-xs cursor-pointer transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl flex items-center space-x-2 text-xs cursor-pointer shadow-3xs transition"
                  >
                    <Save className="h-4 w-4" />
                    <span>{editingVideo ? 'Propose Update' : 'Propose Video'}</span>
                  </button>
                </div>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

// Lucide icon helper
const X: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);
