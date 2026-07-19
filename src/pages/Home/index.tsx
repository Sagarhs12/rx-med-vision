import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ArrowRight, Sparkles, BookOpen, FileText, Layers, Video, 
  CheckCircle, ChevronRight, Play, Award, GraduationCap, Users, Download, Youtube, Star
} from 'lucide-react';
import { dbService } from '../../services/db';
import { CounsellingPlan, PDFProduct, WebsiteSettings, YouTubeChannelInfo, YouTubeVideo, HomepageSection } from '../../types';
import { PlanCard } from '../../components/cards/PlanCard';
import { PDFCard } from '../../components/cards/PDFCard';
import { resolveImageUrl, resolveVideoThumbnail } from '../../lib/drive';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<CounsellingPlan[]>([]);
  const [pdfs, setPDFs] = useState<PDFProduct[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [channelInfo, setChannelInfo] = useState<YouTubeChannelInfo | null>(null);
  const [youtubeVideos, setYoutubeVideos] = useState<YouTubeVideo[]>([]);
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [plansData, pdfsData, settingsData, channelData, vidsData, sectionsData] = await Promise.all([
          dbService.getPlans(),
          dbService.getPDFs(),
          dbService.getSettings(),
          dbService.getYouTubeChannelInfo(),
          dbService.getYouTubeVideos(),
          dbService.getHomepageSections()
        ]);

        setPlans(plansData);
        setPDFs(pdfsData);
        setSettings(settingsData);
        setChannelInfo(channelData);
        setYoutubeVideos(vidsData);
        setSections(sectionsData);
      } catch (err) {
        console.error('Failed to load homepage dynamic content', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();

    // Occasional polling to sync with admin adjustments
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleScrollToPlans = () => {
    const el = document.getElementById('plans');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const featuredPDFs = pdfs.filter(pdf => pdf.featured && (pdf.status || 'published') === 'published').slice(0, 3);

  // Fallback curated educational videos if list is empty
  const defaultCuratedVideos = [
    {
      id: 'vid1',
      title: 'KCET 2026 Choice Entry Mistakes To Avoid - Senior Advisors',
      youtubeUrl: channelInfo?.channel_url || 'https://youtube.com',
      thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=400',
      description: 'Learn how standard ordering errors can drop your allotment by 20,000 ranks.',
      category: 'NEET Counselling',
      tags: ['Counselling', 'KCET'],
      publish_date: '',
      embed_url: '',
      featured: true,
      pinned: true,
      is_short: false,
      status: 'published',
      display_order: 1
    },
    {
      id: 'vid2',
      title: 'NEET UG Counselling: State Quota vs AIQ Explained',
      youtubeUrl: channelInfo?.channel_url || 'https://youtube.com',
      thumbnail: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=400',
      description: 'Understand comparative cutoff benefits, seat matrix ratios, and state reservation rules.',
      category: 'State Quota',
      tags: ['Counselling', 'NEET UG'],
      publish_date: '',
      embed_url: '',
      featured: true,
      pinned: false,
      is_short: false,
      status: 'published',
      display_order: 2
    },
    {
      id: 'vid3',
      title: 'Top Government Medical Colleges Cutoffs & Fees',
      youtubeUrl: channelInfo?.channel_url || 'https://youtube.com',
      thumbnail: 'https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&w=400',
      description: 'Our panel breaks down annual fee matrices, security deposit refunds, and bond durations.',
      category: 'Cutoffs & Ranks',
      tags: ['Fees', 'Cutoffs'],
      publish_date: '',
      embed_url: '',
      featured: true,
      pinned: false,
      is_short: false,
      status: 'published',
      display_order: 3
    }
  ];

  // Get live published videos, prioritizing pinned and featured
  const livePublished = youtubeVideos.filter(v => v.status === 'published');
  const displayVideos = [...livePublished].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return a.display_order - b.display_order;
  }).slice(0, 3);

  // Check if a section is enabled in our configuration
  const isSectionEnabled = (sectionName: string): boolean => {
    const sec = sections.find(s => s.name === sectionName);
    return sec ? sec.enabled : true;
  };

  // Sort sections by display order
  const orderedSections = [...sections].sort((a, b) => a.display_order - b.display_order);

  return (
    <div className="space-y-16 pb-20">
      
      {orderedSections.map((sec) => {
        if (!sec.enabled) return null;

        switch (sec.name) {
          case 'hero_banner':
            return (
              <section key={sec.id} className="relative overflow-hidden bg-gradient-to-br from-white to-blue-50 py-12 sm:py-16 border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  
                  {/* Left Text content */}
                  <div className="space-y-4 sm:space-y-6 lg:col-span-7">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[11px] font-bold uppercase tracking-wider mb-2 w-fit animate-fade-in">
                      <Sparkles className="h-3 w-3 text-blue-600" />
                      <span>{settings?.tagline || 'Expert Guidance • Zero Errors • Dream Medical Colleges'}</span>
                    </div>

                    <h1 className="text-4xl sm:text-5xl font-black text-slate-900 leading-tight tracking-tight">
                      {settings?.hero_title || 'Your Ultimate Gateway to Premium Medical & Counselling Mentorship'}
                    </h1>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl">
                      {settings?.hero_description || "We don't just show cutoffs. We hand-craft your preference sheets, analyze reservation trends, and guide you step-by-step into your dream MBBS, BDS, BAMS, Veterinary, or Pharmacy college. Secure your future with our expert advisory trust."}
                    </p>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <button
                        onClick={handleScrollToPlans}
                        className="px-6 py-3.5 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 flex items-center gap-2 hover:bg-blue-700 text-sm cursor-pointer transition"
                      >
                        <span>Browse Counselling Plans</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <Link
                        to="/paid-pdfs"
                        className="px-6 py-3.5 bg-white border border-slate-200 text-slate-800 rounded-xl font-bold hover:bg-slate-50 shadow-sm text-sm flex items-center space-x-1.5 transition"
                      >
                        <span>Explore PDFs & Bundles</span>
                      </Link>
                    </div>

                    {/* Quick Stats Banner (conditionally displayed if statistics section is also enabled) */}
                    {isSectionEnabled('statistics') && (
                      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/60 max-w-lg">
                        <div className="space-y-1">
                          <p className="text-2xl font-black text-blue-600">12,000+</p>
                          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Consulted</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-2xl font-black text-blue-900">99.8%</p>
                          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Success Rate</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-2xl font-black text-blue-600">0 Error</p>
                          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Choice Sheets</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Illustration/Mockup representation */}
                  <div className="lg:col-span-5 flex justify-center relative">
                    <div className="absolute inset-0 bg-blue-600/5 rounded-bl-[100px] -z-10"></div>
                    <div className="relative w-full h-full bg-white rounded-3xl shadow-2xl border border-blue-100 overflow-hidden flex flex-col p-4 space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Student Live Feed</span>
                        <div className="flex gap-1">
                          <div className="w-2 h-2 rounded-full bg-red-400"></div>
                          <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                          <div className="w-2 h-2 rounded-full bg-green-400"></div>
                        </div>
                      </div>

                      {/* Graphic items representing seat matrices */}
                      <div className="space-y-3">
                        <div className="p-3 bg-blue-50 rounded-lg flex items-center justify-between border border-blue-100/40">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-600 rounded text-white shrink-0">
                              <GraduationCap className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-xs font-extrabold text-blue-950 leading-tight">NEET Rank 14k - Allotment Goal</p>
                              <p className="text-[10px] text-blue-800">BMCRI / KIMS Mock Choice Locked</p>
                            </div>
                          </div>
                          <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded uppercase leading-none">Optimal</span>
                        </div>

                        <div className="p-3 bg-slate-50 rounded-lg flex items-center justify-between border border-slate-100">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-900 rounded text-white shrink-0">
                              <Award className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-xs font-extrabold text-slate-900 leading-tight">KCET Score 145 - Option Tracker</p>
                              <p className="text-[10px] text-slate-500">High Yield Veterinary Branches Claim</p>
                            </div>
                          </div>
                          <span className="bg-blue-100 text-blue-800 text-[9px] font-bold px-2 py-0.5 rounded uppercase leading-none">98% Fit</span>
                        </div>

                        <div className="p-3 border border-slate-100 rounded-lg space-y-2 bg-white">
                          <div className="flex justify-between text-[11px] font-bold text-slate-500">
                            <span className="uppercase tracking-wider text-[9px]">Priority Preference Locking</span>
                            <span className="text-blue-600">Active</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div className="bg-gradient-to-r from-blue-600 to-blue-900 h-full w-[85%] rounded-full"></div>
                          </div>
                        </div>
                      </div>

                      <div className="pt-1 text-center">
                        <span className="text-[10px] font-semibold text-slate-400">Trusted by over 12,000+ Students across India</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );

          case 'youtube_pinned':
            return (
              <section key={sec.id} id="youtube" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 scroll-mt-24">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 border-b border-slate-200 pb-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 flex items-center space-x-1 mb-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping"></span>
                      <span>LIVE VIDEOS</span>
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight tracking-tight">
                      High-Yield Mentorship & Analysis Videos
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Watch our expert mentors explain state counselling guidelines, cutoff matrix calculations, and seat blocking warnings.
                    </p>
                  </div>
                  
                  {(!channelInfo || channelInfo.btn_enabled) && (
                    <a
                      href={channelInfo?.channel_url || settings?.youtube || 'https://youtube.com'}
                      target={channelInfo?.open_new_tab ? '_blank' : '_self'}
                      referrerPolicy="no-referrer"
                      style={{ backgroundColor: channelInfo?.btn_color || '#EF4444' }}
                      className="px-4 py-2 rounded-lg text-white font-bold text-xs transition shadow-sm flex items-center space-x-1.5 whitespace-nowrap shrink-0 hover:opacity-90"
                    >
                      <Video className="h-3.5 w-3.5" />
                      <span>{channelInfo?.btn_text || 'Visit YouTube Channel'}</span>
                    </a>
                  )}
                </div>

                {/* Video Grid */}
                {displayVideos.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {displayVideos.map((vid) => (
                      <div 
                        key={vid.id} 
                        className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow transition-all duration-300 group flex flex-col justify-between h-full"
                      >
                        <div className="relative aspect-video bg-black overflow-hidden shrink-0">
                          <img 
                            src={resolveVideoThumbnail(vid.thumbnail, vid.youtube_url)} 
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
                          
                          {/* Video Labels */}
                          <div className="absolute top-2 left-2 flex flex-col gap-1 items-start z-10">
                            <span className="text-[9px] font-black uppercase tracking-wider text-white bg-slate-900/90 px-2 py-0.5 rounded">
                              {vid.category}
                            </span>
                            {vid.pinned && (
                              <span className="text-[9px] font-black uppercase tracking-wider text-white bg-amber-600/90 px-2 py-0.5 rounded flex items-center space-x-1">
                                <Star className="h-2.5 w-2.5 fill-current" />
                                <span>Pinned</span>
                              </span>
                            )}
                          </div>

                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/40 transition">
                            <a
                              href={vid.youtube_url || channelInfo?.channel_url}
                              target="_blank"
                              referrerPolicy="no-referrer"
                              className="p-3 bg-red-600 text-white rounded-full hover:scale-110 transition shadow flex items-center justify-center cursor-pointer"
                            >
                              <Play className="h-4.5 w-4.5 fill-white ml-0.5" />
                            </a>
                          </div>
                        </div>
                        
                        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                          <div className="space-y-1.5">
                            <h3 className="font-bold text-slate-900 text-xs sm:text-sm leading-snug group-hover:text-red-600 transition line-clamp-2">
                              {vid.title}
                            </h3>
                            <p className="text-xs text-slate-500 leading-normal line-clamp-2">
                              {vid.description}
                            </p>

                            <div className="flex flex-wrap gap-1 pt-1">
                              {vid.tags.map(tag => (
                                <span key={tag} className="text-[9px] font-semibold text-slate-400 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded">
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          </div>
                          <a
                            href={vid.youtube_url || channelInfo?.channel_url}
                            target="_blank"
                            referrerPolicy="no-referrer"
                            className="inline-flex items-center text-[11px] font-bold text-red-600 hover:text-red-700 transition"
                          >
                            <span>Watch on YouTube</span>
                            <ArrowRight className="h-3 w-3 ml-1" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-6">
                    <Video className="h-8 w-8 text-slate-300 mx-auto mb-2 animate-pulse" />
                    <p className="text-xs text-slate-500 font-semibold">No counseling videos available currently.</p>
                  </div>
                )}
              </section>
            );

          case 'counselling_plans':
            return (
              <section key={sec.id} id="plans" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 py-4 scroll-mt-24">
                <div className="text-center max-w-3xl mx-auto space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-2 py-0.5 rounded w-fit mx-auto inline-block">
                    Choose Your Mentorship Tier
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight tracking-tight">
                    Professional Counselling Support Packages
                  </h2>
                  <p className="text-slate-500 text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto">
                    Select a plan tailored directly for your target exam and desired support level. From basic cutoff matrices to active choice-locking supervisions with our expert advisors.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 items-stretch">
                  {plans.map((plan) => (
                    <PlanCard key={plan.id} plan={plan} />
                  ))}
                </div>
              </section>
            );

          case 'paid_pdfs':
            return featuredPDFs.length > 0 ? (
              <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 border-b border-slate-200 pb-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight tracking-tight">Featured Cutoffs & Master PDFs</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Specially compiled analytical books with past 3 years state and AIQ matrices.
                    </p>
                  </div>
                  <Link 
                    to="/paid-pdfs" 
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1 whitespace-nowrap shrink-0 group"
                  >
                    <span>View All PDFs</span>
                    <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {featuredPDFs.map((pdf) => (
                    <PDFCard key={pdf.id} pdf={pdf} />
                  ))}
                </div>
              </section>
            ) : null;

          case 'about_us':
            return (
              <section key={sec.id} className="bg-slate-50 border-y border-slate-200/60 py-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
                  <h2 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Aspirations Covered
                  </h2>
                  <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-[11px] font-bold text-slate-400">
                    {['NEET UG', 'KCET (KARNATAKA)', 'COMEDK', 'MBBS SEAT MATRIX', 'BDS', 'BAMS/BHMS', 'VETERINARY', 'AGRICULTURE', 'NURSING'].map((item, i) => (
                      <span key={i} className="px-3.5 py-1.5 bg-white rounded-lg border border-slate-200 shadow-3xs text-slate-700">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </section>
            );

          default:
            return null;
        }
      })}

      {/* Render Portal Quick Links unconditionally as standard portal accessibility */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-[11px] font-bold uppercase tracking-widest text-blue-900 mb-6">
          ⚡ Quick Portal Access
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/free-pdfs"
            className="group p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-blue-600 hover:shadow transition duration-200 text-center space-y-2.5"
          >
            <div className="mx-auto w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 group-hover:scale-105 transition duration-200">
              <Download className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Free PDFs</h3>
            <p className="text-[11px] text-slate-500 leading-tight">Download Syllabus Guides, weightages & formula keys instantly.</p>
          </Link>

          <Link
            to="/paid-pdfs"
            className="group p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-blue-600 hover:shadow transition duration-200 text-center space-y-2.5"
          >
            <div className="mx-auto w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 group-hover:scale-105 transition duration-200">
              <FileText className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Paid PDF Books</h3>
            <p className="text-[11px] text-slate-500 leading-tight">Analyze closing ranks, bond penalty rules & seat locking guidelines.</p>
          </Link>

          <a
            href="#youtube"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('youtube')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="group p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-blue-600 hover:shadow transition duration-200 text-center space-y-2.5"
          >
            <div className="mx-auto w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center text-red-600 group-hover:scale-105 transition duration-200">
              <Video className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">YouTube Videos</h3>
            <p className="text-[11px] text-slate-500 leading-tight">High-yield options entry breakdowns by Sagar Sir.</p>
          </a>

          <Link
            to="/about"
            className="group p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-blue-600 hover:shadow transition duration-200 text-center space-y-2.5"
          >
            <div className="mx-auto w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 group-hover:scale-105 transition duration-200">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">About Us</h3>
            <p className="text-[11px] text-slate-500 leading-tight">Read about our medical guidance mission, ethics, and service values.</p>
          </Link>
        </div>
      </section>

    </div>
  );
};
