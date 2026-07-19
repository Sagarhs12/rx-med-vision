import React, { useEffect, useState } from 'react';
import { dbService } from '../../services/db';
import { AnnouncementSettings } from '../../types';

export const AnnouncementBar: React.FC = () => {
  const [settings, setSettings] = useState<AnnouncementSettings | null>(null);

  const fetchAnnouncement = async () => {
    const data = await dbService.getAnnouncementSettings();
    setSettings(data);
  };

  useEffect(() => {
    fetchAnnouncement();
    const interval = setInterval(fetchAnnouncement, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!settings || !settings.enabled) return null;

  // Check if announcement is within date range
  const today = new Date().toISOString().split('T')[0];
  if (settings.start_date && today < settings.start_date) return null;
  if (settings.end_date && today > settings.end_date) return null;

  const bgStyle = { backgroundColor: settings.bg_color || '#1e293b' };
  const textStyle = { color: settings.text_color || '#ffffff' };

  return (
    <div 
      className="h-8 flex items-center overflow-hidden border-y border-black/10 text-xs font-medium relative z-40 shadow-inner"
      style={bgStyle}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center">
        <span className={`
          text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-widest shrink-0 mr-3 leading-none animate-pulse
          ${settings.priority === 'high' ? 'bg-rose-500 text-white' : settings.priority === 'medium' ? 'bg-amber-500 text-slate-900' : 'bg-blue-500 text-white'}
        `}>
          {settings.priority || 'ALERT'}
        </span>
        <div className="relative w-full overflow-hidden flex items-center">
          <div 
            className="animate-marquee hover:pause whitespace-nowrap inline-block font-semibold"
            style={{ 
              animationDuration: `${settings.speed || 15}s`,
              ...textStyle
            }}
          >
            {settings.messages && settings.messages.length > 0 
              ? settings.messages.join('      ★      ') 
              : settings.message}
          </div>
        </div>
      </div>
    </div>
  );
};
