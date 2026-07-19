import React, { useState, useEffect } from 'react';
import { Play, Search, Youtube, Star, Radio, ArrowRight, ExternalLink, Sliders } from 'lucide-react';
import { dbService } from '../../services/db';
import { YouTubeChannelInfo, YouTubeVideo } from '../../types';
import { resolveImageUrl, resolveVideoThumbnail } from '../../lib/drive';

export const Videos: React.FC = () => {
  const [channelInfo, setChannelInfo] = useState<YouTubeChannelInfo | null>(null);
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'long' | 'shorts'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [channelData, vidsData] = await Promise.all([
          dbService.getYouTubeChannelInfo(),
          dbService.getYouTubeVideos(),
        ]);
        setChannelInfo(channelData);
        // Sort by display order
        setVideos(vidsData.filter(v => v.status === 'published').sort((a, b) => a.display_order - b.display_order));
      } catch (err) {
        console.error('Failed loading public YouTube page data', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
    // Refresh periodically so super admin updates show immediately
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredVideos = videos.filter(vid => {
    const matchesSearch = vid.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          vid.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          vid.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (activeFilter === 'shorts') {
      return matchesSearch && (vid.is_short || vid.category === 'Shorts');
    }
    if (activeFilter === 'long') {
      return matchesSearch && (!vid.is_short && vid.category !== 'Shorts');
    }
    return matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      
      {/* Channel Hub Banner */}
      {channelInfo && (
        <div className="bg-slate-900 text-white rounded-3xl overflow-hidden shadow-xl border border-slate-800 relative">
          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-red-600/10 rounded-full blur-3xl -z-10"></div>
          
          <div className="p-6 sm:p-10 flex flex-col md:flex-row items-center gap-6 sm:gap-8">
            {/* Logo */}
            <div className="relative shrink-0">
              <img
                src={resolveImageUrl(channelInfo.logo) || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200'}
                alt={channelInfo.channel_name}
                className="h-20 w-20 sm:h-24 sm:w-24 rounded-full border-4 border-red-500/80 object-cover shadow-lg"
              />
              <div className="absolute -bottom-1 -right-1 bg-red-600 text-white p-1.5 rounded-full border-2 border-slate-900 shadow-md">
                <Youtube className="h-4 w-4 fill-current" />
              </div>
            </div>

            {/* Info & Subscribe CTA */}
            <div className="flex-1 text-center md:text-left space-y-3">
              <div className="flex flex-col sm:flex-row items-center sm:items-baseline gap-2 justify-center md:justify-start">
                <h1 className="text-xl sm:text-2xl font-black font-display tracking-tight text-white">
                  {channelInfo.channel_name || 'RX MED VISION'}
                </h1>
                <span className="text-xs text-slate-400 font-bold bg-slate-800 px-2 py-0.5 rounded-md">
                  {channelInfo.channel_handle || '@rxmedvision'}
                </span>
              </div>
              
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
                {channelInfo.description || 'Welcome to RX MED VISION! We cover high-yield medical counselling strategies, KCET trends, and essential NEET UG guidelines.'}
              </p>

              {channelInfo.btn_enabled && (
                <div className="pt-2 flex justify-center md:justify-start">
                  <a
                    href={channelInfo.channel_url}
                    target={channelInfo.open_new_tab ? '_blank' : '_self'}
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    style={{ backgroundColor: channelInfo.btn_color || '#EF4444' }}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl text-white font-bold text-xs shadow-md transition hover:scale-102 hover:shadow-lg hover:opacity-90 cursor-pointer"
                  >
                    <Youtube className="h-4 w-4 fill-current" />
                    <span>{channelInfo.btn_text || 'Subscribe for Counselling Alerts'}</span>
                    <ExternalLink className="h-3 w-3 opacity-80" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Filter / Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row gap-4 justify-between items-center">
        {/* Search Input */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search high-yield videos, cutoff analyses, choice filling tips..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-red-500 bg-slate-50/40 text-slate-700 font-medium"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex bg-slate-100 rounded-xl p-1 w-full md:w-auto shrink-0 justify-center">
          <button
            onClick={() => setActiveFilter('all')}
            className={`flex-1 md:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeFilter === 'all' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            All Videos
          </button>
          <button
            onClick={() => setActiveFilter('long')}
            className={`flex-1 md:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeFilter === 'long' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Mentorship Videos
          </button>
          <button
            onClick={() => setActiveFilter('shorts')}
            className={`flex-1 md:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeFilter === 'shorts' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Shorts & Quick Alerts
          </button>
        </div>
      </div>

      {/* Videos Grid */}
      {loading ? (
        <div className="py-24 text-center text-slate-400 text-xs font-semibold flex flex-col items-center justify-center space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-red-600 border-t-transparent"></div>
          <span>Loading dynamic video hub...</span>
        </div>
      ) : filteredVideos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((vid) => (
            <div 
              key={vid.id} 
              className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 group flex flex-col justify-between h-full"
            >
              <div className="relative aspect-video bg-black overflow-hidden shrink-0">
                <img 
                  src={resolveVideoThumbnail(vid.thumbnail, vid.youtube_url || '')} 
                  alt={vid.title} 
                  className="w-full h-full object-cover group-hover:scale-102 transition duration-500"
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
                
                {/* Labels */}
                <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start z-10">
                  {vid.category && vid.category !== 'General' && (
                    <span className="text-[9px] font-black uppercase tracking-wider text-white bg-slate-900/90 px-2 py-0.5 rounded">
                      {vid.category}
                    </span>
                  )}
                  {vid.pinned && (
                    <span className="text-[9px] font-black uppercase tracking-wider text-white bg-amber-600 px-2 py-0.5 rounded flex items-center space-x-1">
                      <Star className="h-2.5 w-2.5 fill-current" />
                      <span>Pinned</span>
                    </span>
                  )}
                </div>

                <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/45 transition">
                  <a
                    href={vid.youtube_url}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    className="p-3.5 bg-red-600 text-white rounded-full hover:scale-110 transition shadow-lg flex items-center justify-center cursor-pointer"
                  >
                    <Play className="h-5 w-5 fill-white ml-0.5" />
                  </a>
                </div>
              </div>
              
              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-black text-slate-900 text-sm leading-snug group-hover:text-red-600 transition line-clamp-2">
                    {vid.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                    {vid.description}
                  </p>

                  {vid.tags && vid.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {vid.tags.map(tag => (
                        <span key={tag} className="text-[9px] font-semibold text-slate-500 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-semibold font-mono">
                    {vid.publish_date ? new Date(vid.publish_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recently Added'}
                  </span>
                  
                  <a
                    href={vid.youtube_url}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-xs font-black text-red-600 hover:text-red-700 transition"
                  >
                    <span>Watch Video</span>
                    <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 border border-dashed border-slate-200 rounded-3xl max-w-xl mx-auto p-6 space-y-3">
          <Youtube className="h-10 w-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">No Videos Found</h3>
          <p className="text-xs text-slate-500">
            No dynamic videos matched your search criteria or filter tab. Super admins add new content regularly!
          </p>
          <button
            onClick={() => { setSearchQuery(''); setActiveFilter('all'); }}
            className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold text-xs"
          >
            Reset Filters
          </button>
        </div>
      )}

    </div>
  );
};
