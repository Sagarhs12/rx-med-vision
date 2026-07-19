import { createClient } from '@supabase/supabase-js';
import { 
  User, UserRole, CounsellingPlan, PDFProduct, BookingRequest, 
  ContactMessage, Announcement, WebsiteSettings,
  ApprovalModule, DraftStatus, ApprovalWorkflowConfig,
  AdminPermissions, ContentDraft, ContentVersion,
  ApprovalComment, NotificationLog,
  YouTubeChannelInfo, YouTubeVideo, HomepageSection,
  TemporaryPermission, DetailedAuditLog,
  WhyChooseCard, StudentBenefitCard, PageSEO, AboutPageSettings,
  ContactCard, ContactFormSettings, ContactPageSettings,
  NavigationMenuItem, HeaderSettings, AnnouncementSettings,
  FooterCompany, FooterCTA, FooterLink, FooterPolicyLink, FooterSupport, FooterSocialLink, FooterBottomTag, FooterDesignSettings, FooterVisibility, FooterSettings
} from '../types';

// Read Supabase keys from environment
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

// Initialize real Supabase client only if keys are present
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    }) 
  : null;

// ==========================================
// SEED DATA FOR LOCAL FALLBACK
// ==========================================

const DEFAULT_USERS: User[] = [
  {
    id: '1',
    email: 'sagar03sh@gmail.com',
    name: 'Sagar Sir (Super Admin)',
    role: 'super_admin',
    phone: '9123456789',
    status: 'active',
    created_at: new Date().toISOString(),
    password: 'shsshs942'
  },
  {
    id: 'super_admin_akash',
    email: 'akashgoudapatil8@gmail.com',
    name: 'Akash Goudapatil (Super Admin)',
    role: 'super_admin',
    phone: '9123456780',
    status: 'active',
    created_at: new Date().toISOString(),
    password: 'Akash@008'
  },
  {
    id: 'super_admin_ravi',
    email: 'whitecoatkannadiga@gmail.com',
    name: 'SAMARTH DHAVALESHWAR',
    role: 'super_admin',
    phone: '9123456781',
    status: 'active',
    created_at: new Date().toISOString(),
    password: 'Ravi@948'
  },
  {
    id: '2',
    email: 'admin@rxmedvision.com',
    name: 'Rahul Kumar (Admin)',
    role: 'admin',
    phone: '9876543210',
    status: 'active',
    created_at: new Date().toISOString(),
    password: 'admin123'
  },
  {
    id: '3',
    email: 'subadmin@rxmedvision.com',
    name: 'Priya Sharma (Sub Admin)',
    role: 'sub_admin',
    phone: '9988776655',
    status: 'active',
    created_at: new Date().toISOString(),
    password: 'admin123'
  }
];

const DEFAULT_PLANS: CounsellingPlan[] = [
  {
    id: 'plan_99',
    name: '10 Minute Consultation',
    badge: 'Quick Check',
    price: 99,
    included_features: [
      '10-minute high-impact phone call with senior counselor',
      'Eligibility check and rank analysis overview',
      'Immediate clarification of single major doubt'
    ],
    excluded_features: [
      'Detailed personalized choice filling sheet',
      '24/7 dedicated WhatsApp support team',
      'Spot round vacancy notifications & strategies',
      'Category quota seat optimization checks'
    ],
    best_for: 'Students with single urgent queries or eligibility doubts',
    display_order: 1
  },
  {
    id: 'plan_1599',
    name: 'Basic Guidance',
    badge: 'Budget Choice',
    price: 1599,
    included_features: [
      '1 detailed counseling call session (30 mins)',
      'Previous year cutoff analysis report (PDF)',
      'Basic listing of college options based on rank',
      'Guidance on required verification documents'
    ],
    excluded_features: [
      'Interactive choice filling list preparation',
      'Continuous WhatsApp support throughout counseling rounds',
      'Private/Deemed university special strategy'
    ],
    best_for: 'Self-sufficient students who just need database reports',
    display_order: 2
  },
  {
    id: 'plan_3500',
    name: 'Guided Support',
    badge: 'Popular',
    price: 3500,
    included_features: [
      'Unlimited counselling guidance calls till Round 2',
      'Customized choice preference sheet template',
      'Document verification assistant',
      'State-quota vs All-India-quota comparative report'
    ],
    excluded_features: [
      'Dedicated private WhatsApp group',
      'Direct contact with Sagar Sir',
      'Spot & Stray vacancy round custom tracking'
    ],
    best_for: 'State-quota aspirants looking for clear roadmaps',
    display_order: 3
  },
  {
    id: 'plan_6500',
    name: 'Premium Guidance',
    badge: 'Highly Recommended',
    price: 6500,
    included_features: [
      'Everything in Guided Support',
      'Dedicated WhatsApp group with 3 senior mentors',
      'Category-wise seat optimization & reservation claim checks',
      'Cutoff alert notifications via SMS & WhatsApp',
      'Mock allotment review & adjustment'
    ],
    excluded_features: [
      'Direct phone/zoom sessions with founder',
      'Stray round priority support'
    ],
    best_for: 'All India Quota (AIQ) & Private College aspirants',
    display_order: 4
  },
  {
    id: 'plan_7999',
    name: 'Elite Guidance',
    badge: 'Elite Choice',
    price: 7999,
    included_features: [
      'All Premium Guidance features',
      'Direct one-on-one video/zoom consulting sessions',
      'Dedicated document verification review and pre-check',
      'Stray round vacancy alert & instant choice optimization'
    ],
    excluded_features: [
      'Direct priority 24/7 hotline with founder'
    ],
    best_for: 'Students looking to secure high-demand clinical branches',
    display_order: 5
  },
  {
    id: 'plan_9999',
    name: 'Platinum Mentorship',
    badge: 'Founder Care',
    price: 9999,
    included_features: [
      'All Elite Guidance features',
      'Priority 24/7 hotline support with senior coordinators',
      'Double-checked choice preference listing locked by seniors',
      'Post-allotment joining support (fee queries, bond checks)',
      'Personalized college list directly signed off by Sagar Sir'
    ],
    excluded_features: [
      'Direct offline/personal meet with founder'
    ],
    best_for: 'Students seeking zero-error premium preference planning',
    display_order: 6
  },
  {
    id: 'plan_14999',
    name: 'Diamond Mentorship',
    badge: 'Absolute VIP',
    price: 14999,
    included_features: [
      'All Platinum Mentorship features',
      'Direct private calls & WhatsApp with the founder (Sagar Sir)',
      'Supervised application form entry via Zoom screen-share',
      'Ultimate zero-risk choice locking execution',
      'Full refund guarantee if no seat is allocated in any round*'
    ],
    excluded_features: [],
    best_for: 'Aspirants who demand absolute perfection and maximum security',
    display_order: 7
  }
];

const DEFAULT_PDFS: PDFProduct[] = [
  {
    id: 'pdf_1',
    title: 'NEET UG 2026 High-Yield Biology Mnemonics Sheet',
    description: 'All 38 chapters formulas, cycle charts, and shortcut mnemonics designed for rapid recall under pressure.',
    type: 'single',
    thumbnail_url: 'https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?auto=format&fit=crop&q=80&w=600',
    price: 0,
    old_price: 199,
    discount: 100,
    featured: true,
    storage_path: 'free_bio_mnemonics.pdf',
    created_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'pdf_2',
    title: 'KCET Physics Essential Formula Pocket Book',
    description: 'Pocket formula booklet covering 1st & 2nd PUC Physics. Perfect for last-minute revisions before the exam.',
    type: 'single',
    thumbnail_url: 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&q=80&w=600',
    price: 0,
    old_price: 149,
    discount: 100,
    featured: false,
    storage_path: 'free_physics_formulas.pdf',
    created_at: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'pdf_3',
    title: 'Complete MBBS/BDS College Cutoffs & Bond Policies (All India Quota)',
    description: 'Comprehensive data of closing ranks, category quotas, annual fees, and bond penalty policies for all government colleges.',
    type: 'single',
    thumbnail_url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=600',
    price: 199,
    old_price: 599,
    discount: 67,
    featured: true,
    storage_path: 'mbbs_cutoffs_all_states.pdf',
    created_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'pdf_4',
    title: 'Ultimate Medical Counselling Master PDF Bundle',
    description: 'The definitive bundle pack combining All States MBBS cutoffs, BDS cutoffs, Ayush (BAMS/BHMS) counseling guides, and seat locking manuals.',
    type: 'bundle',
    thumbnail_url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=600',
    price: 499,
    old_price: 1499,
    discount: 66,
    featured: true,
    storage_path: 'counselling_master_bundle.zip',
    created_at: new Date().toISOString()
  }
];

const DEFAULT_ANNOUNCEMENT: Announcement = {
  id: 'announcement_1',
  message: '🔥 NEET UG 2026 Counselling Registrations are LIVE! Grab our Premium Guidance plan now to ensure 100% seat optimization. Limited slots available! 🔥',
  enabled: true,
  speed: 15
};

const DEFAULT_SETTINGS: WebsiteSettings = {
  id: 'settings_1',
  website_name: 'RX MED VISION',
  logo: '🩺 RX MED VISION',
  favicon: '🩺',
  hero_title: 'Your Ultimate Gateway to Premium Medical & Counselling Mentorship',
  hero_description: 'We don\'t just show cutoffs. We hand-craft your preference sheets, analyze reservation trends, and guide you step-by-step into your dream MBBS, BDS, BAMS, Veterinary, or Pharmacy college. Secure your future with Sagar Sir\'s trust.',
  tagline: 'Expert Guidance • Zero Errors • Dream Medical Colleges',
  about: 'RX MED VISION is India\'s premier digital medical counselling consultancy and educational resources platform. Led by Sagar Sir and a core team of top senior medical counsellors, we have helped thousands of students decode KCET, COMEDK, and NEET UG counseling complexities. We believe in providing clear, analytical, and bias-free options so every student gets the absolute best seat for their hard-earned score.',
  contact_email: 'support@rxmedvision.com',
  contact_phone: '+91 87221 97924',
  whatsapp_number: '918722197924',
  youtube: 'https://youtube.com/@rxmedvision',
  facebook: 'https://facebook.com/rxmedvision',
  instagram: 'https://instagram.com/rxmedvision',
  telegram: 'https://t.me/rxmedvision',
  linkedin: 'https://linkedin.com/company/rxmedvision',
  twitter: 'https://twitter.com/rxmedvision',
  privacy_policy: 'Your privacy is extremely important to us. All students submitting contact messages or counseling booking details are stored securely. We do not sell, rent, or disclose student data to third-party colleges. Student details are exclusively used for custom analysis and booking validation.',
  refund_policy: 'Counseling guidance plans (except Diamond Mentorship) are non-refundable once the consultation begins. For digital PDFs, due to the instant downloadable nature of the products, we do not offer refunds once the file is sent. Please review descriptions carefully before booking/buying.',
  terms: 'By utilizing RX MED VISION, you agree to provide authentic rank, exam scores, and category certifications. Custom choice filling sheets are advisory in nature based on historical data. Final allotments are subject to state/national boards algorithms. We do not guarantee admission by corrupt or backdoor methods.'
};

const DEFAULT_YOUTUBE_CHANNEL: YouTubeChannelInfo = {
  channel_name: 'RX MED VISION',
  channel_url: 'https://youtube.com/@rxmedvision',
  channel_handle: '@rxmedvision',
  channel_id: 'UCsomechannelid',
  logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200',
  banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200',
  description: 'Welcome to RX MED VISION! We cover medical counselling strategies, previous year cutoff trends, and essential guidelines for NEET, KCET, COMEDK, and other major exams. Subscribe to stay updated!',
  btn_enabled: true,
  btn_text: 'Subscribe for Live Counselling Alerts',
  btn_color: '#EF4444',
  btn_icon: 'youtube',
  open_new_tab: true
};

const DEFAULT_YOUTUBE_VIDEOS: YouTubeVideo[] = [
  {
    id: 'yt_1',
    title: 'How to lock choices in NEET UG Counselling – Step-by-Step Guide',
    youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    embed_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600',
    description: 'Learn the exact method of medical choices selection and lock your college options safely in NEET UG. Sagar Sir explains common errors students make and how to prevent options loss.',
    category: 'NEET Counselling',
    tags: ['NEET UG', 'Choice Filling', 'Medical Counselling'],
    featured: true,
    pinned: true,
    is_short: false,
    status: 'published',
    publish_date: new Date().toISOString(),
    display_order: 1
  },
  {
    id: 'yt_2',
    title: 'KCET State Quota vs All India Quota: Which is better for low score?',
    youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    embed_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    thumbnail: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=600',
    description: 'In this video we compare cutoffs and registration processes for state quota versus national AIQ, showing rank optimization cases.',
    category: 'State Quota',
    tags: ['KCET', 'AIQ', 'Counselling'],
    featured: true,
    pinned: false,
    is_short: false,
    status: 'published',
    publish_date: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    display_order: 2
  },
  {
    id: 'yt_3',
    title: 'Short: NEET UG cutoff drop expectation!',
    youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    embed_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    thumbnail: 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&q=80&w=600',
    description: 'Quick check of category cutoff drops expected for AIQ Government MBBS seats this year.',
    category: 'Shorts',
    tags: ['NEET', 'Cutoffs', 'Shorts'],
    featured: false,
    pinned: false,
    is_short: true,
    status: 'published',
    publish_date: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
    display_order: 3
  }
];

const DEFAULT_HOMEPAGE_SECTIONS: HomepageSection[] = [
  { id: 'sec_1', name: 'announcement_bar', label: 'Announcement Bar', enabled: true, display_order: 1 },
  { id: 'sec_2', name: 'hero_banner', label: 'Hero Banner', enabled: true, display_order: 2 },
  { id: 'sec_3', name: 'youtube_pinned', label: 'YouTube Featured Section', enabled: true, display_order: 3 },
  { id: 'sec_4', name: 'counselling_plans', label: 'Counselling Plans Grid', enabled: true, display_order: 4 },
  { id: 'sec_5', name: 'free_pdfs', label: 'Free Resources Section', enabled: true, display_order: 5 },
  { id: 'sec_6', name: 'paid_pdfs', label: 'Premium PDF Store Section', enabled: true, display_order: 6 },
  { id: 'sec_7', name: 'statistics', label: 'Student Statistics', enabled: true, display_order: 7 },
  { id: 'sec_8', name: 'about_us', label: 'About RX MED VISION', enabled: true, display_order: 8 }
];

// Helper Storage Keys
const getLocal = <T>(key: string, defaultValue: T): T => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(data) as T;
  } catch {
    return defaultValue;
  }
};

const setLocal = <T>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

// ==========================================
// UNIFIED DATABASE & AUTHENTICATION SERVICE
// ==========================================

export const dbService = {
  // Audit logging helper
  logActivity: async (action: string, module: string, oldData: any = null, newData: any = null) => {
    const sessionUserStr = localStorage.getItem('rxmed_session');
    let userId = '1';
    let adminName = 'Sagar Sir (Super Admin)';
    if (sessionUserStr) {
      try {
        const u = JSON.parse(sessionUserStr);
        userId = u.id;
        adminName = u.name;
      } catch {}
    }

    const logEntry = {
      id: 'log_' + Math.random().toString(36).substring(2, 9),
      user_id: userId,
      admin_name: adminName,
      action,
      module,
      old_data: oldData,
      new_data: newData,
      timestamp: new Date().toISOString()
    };

    // Store locally
    const logs = getLocal<any[]>('rxmed_logs', []);
    logs.unshift(logEntry);
    setLocal('rxmed_logs', logs);

    // If Supabase is connected
    if (supabase) {
      try {
        await supabase.from('admin_activity_logs').insert({
          user_id: userId === '1' || userId.startsWith('admin_') || userId.includes('super_admin') ? null : userId,
          admin_name: adminName,
          action,
          module,
          old_data: oldData,
          new_data: newData
        });
      } catch (e) {
        console.warn('Supabase log record failed:', e);
      }
    }
  },

  getLogs: async (): Promise<any[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('admin_activity_logs')
          .select('*')
          .order('timestamp', { ascending: false });
        if (!error && data) {
          return data.map(d => ({
            id: d.id,
            user_id: d.user_id,
            admin_name: d.admin_name,
            action: d.action,
            module: d.module,
            old_data: d.old_data,
            new_data: d.new_data,
            timestamp: d.timestamp
          }));
        }
      } catch (e) {
        console.warn('Failed to query Supabase logs, falling back:', e);
      }
    }
    return getLocal<any[]>('rxmed_logs', []);
  },

  // Announcements
  getAnnouncement: async (): Promise<Announcement> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('announcements').select('*').limit(1).single();
        if (!error && data) {
          return {
            id: data.id,
            message: data.text,
            enabled: data.is_active,
            speed: data.speed
          };
        }
      } catch (e) {
        console.warn('Failed fetching announcement from Supabase, falling back');
      }
    }
    return getLocal<Announcement>('rxmed_announcement', DEFAULT_ANNOUNCEMENT);
  },

  updateAnnouncement: async (announcement: Partial<Announcement>): Promise<Announcement> => {
    const local = getLocal<Announcement>('rxmed_announcement', DEFAULT_ANNOUNCEMENT);
    const updated = { ...local, ...announcement };
    setLocal('rxmed_announcement', updated);

    if (supabase) {
      try {
        await supabase.from('announcements').update({
          text: updated.message,
          is_active: updated.enabled,
          speed: updated.speed
        }).match({ id: 'e6b8c8d8-fa9b-4b10-8b01-5231c2e4ef1a' });
      } catch (e) {
        console.warn('Failed updating announcement in Supabase');
      }
    }

    await dbService.logActivity('Update Announcement', 'Settings', local, updated);
    return updated;
  },

  // Website Settings
  getSettings: async (): Promise<WebsiteSettings> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('website_settings').select('*').limit(1).single();
        if (!error && data) {
          return {
            id: data.id,
            website_name: data.website_name,
            logo: data.logo_url || '🩺 RX MED VISION',
            favicon: '🩺',
            hero_title: data.hero_title || DEFAULT_SETTINGS.hero_title,
            hero_description: data.hero_description || DEFAULT_SETTINGS.hero_description,
            tagline: data.hero_tagline || DEFAULT_SETTINGS.tagline,
            about: data.about || DEFAULT_SETTINGS.about,
            contact_email: data.email || DEFAULT_SETTINGS.contact_email,
            contact_phone: data.phone || DEFAULT_SETTINGS.contact_phone,
            whatsapp_number: data.whatsapp_number || DEFAULT_SETTINGS.whatsapp_number,
            youtube: data.social_links?.youtube || '',
            facebook: data.social_links?.facebook || '',
            instagram: data.social_links?.instagram || '',
            telegram: data.social_links?.telegram || '',
            linkedin: data.social_links?.linkedin || '',
            twitter: data.social_links?.twitter || '',
            privacy_policy: data.privacy_policy || DEFAULT_SETTINGS.privacy_policy,
            refund_policy: data.refund_policy || DEFAULT_SETTINGS.refund_policy,
            terms: data.terms || DEFAULT_SETTINGS.terms
          };
        }
      } catch (e) {
        console.warn('Failed fetching settings from Supabase, falling back');
      }
    }
    return getLocal<WebsiteSettings>('rxmed_settings', DEFAULT_SETTINGS);
  },

  updateSettings: async (settings: Partial<WebsiteSettings>): Promise<WebsiteSettings> => {
    const local = getLocal<WebsiteSettings>('rxmed_settings', DEFAULT_SETTINGS);
    const updated = { ...local, ...settings };
    setLocal('rxmed_settings', updated);

    if (supabase) {
      try {
        await supabase.from('website_settings').update({
          website_name: updated.website_name,
          logo_url: updated.logo,
          hero_title: updated.hero_title,
          hero_tagline: updated.tagline,
          hero_description: updated.hero_description,
          phone: updated.contact_phone,
          email: updated.contact_email,
          whatsapp_number: updated.whatsapp_number,
          social_links: {
            youtube: updated.youtube,
            facebook: updated.facebook,
            instagram: updated.instagram,
            telegram: updated.telegram,
            linkedin: updated.linkedin,
            twitter: updated.twitter
          },
          privacy_policy: updated.privacy_policy,
          refund_policy: updated.refund_policy,
          terms: updated.terms,
          about: updated.about
        }).match({ id: 'd8a9e6fc-580f-488f-b98a-241fa023e10c' });
      } catch (e) {
        console.warn('Failed updating settings in Supabase');
      }
    }

    await dbService.logActivity('Update Website Settings', 'Settings', local, updated);
    return updated;
  },

  // YouTube Channel Info
  getYouTubeChannelInfo: async (): Promise<YouTubeChannelInfo> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('youtube_channel').select('*').limit(1).single();
        if (!error && data) {
          return {
            channel_name: data.channel_name,
            channel_url: data.channel_url,
            channel_handle: data.channel_handle,
            channel_id: data.channel_id,
            logo: data.logo || '',
            banner: data.banner || '',
            description: data.description || '',
            btn_enabled: data.btn_enabled,
            btn_text: data.btn_text,
            btn_color: data.btn_color,
            btn_icon: data.btn_icon,
            open_new_tab: data.open_new_tab
          };
        }
      } catch (e) {
        console.warn('Failed fetching youtube_channel from Supabase, falling back to local storage');
      }
    }
    return getLocal<YouTubeChannelInfo>('rxmed_youtube_channel', DEFAULT_YOUTUBE_CHANNEL);
  },

  updateYouTubeChannelInfo: async (info: Partial<YouTubeChannelInfo>): Promise<YouTubeChannelInfo> => {
    const local = await dbService.getYouTubeChannelInfo();
    const updated = { ...local, ...info };
    setLocal('rxmed_youtube_channel', updated);

    if (supabase) {
      try {
        await supabase.from('youtube_channel').upsert({
          id: 'single',
          channel_name: updated.channel_name,
          channel_url: updated.channel_url,
          channel_handle: updated.channel_handle,
          channel_id: updated.channel_id,
          logo: updated.logo,
          banner: updated.banner,
          description: updated.description,
          btn_enabled: updated.btn_enabled,
          btn_text: updated.btn_text,
          btn_color: updated.btn_color,
          btn_icon: updated.btn_icon,
          open_new_tab: updated.open_new_tab,
          updated_at: new Date().toISOString()
        });
      } catch (e) {
        console.warn('Failed saving youtube_channel in Supabase');
      }
    }

    await dbService.logActivity('Update YouTube Channel Info', 'Settings', local, updated);
    return updated;
  },

  // YouTube Videos
  getYouTubeVideos: async (): Promise<YouTubeVideo[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('youtube_videos').select('*').order('display_order', { ascending: true });
        if (!error && data) {
          return data.map(v => ({
            id: v.id,
            title: v.title,
            youtube_url: v.youtube_url,
            embed_url: v.embed_url,
            thumbnail: v.thumbnail,
            description: v.description || '',
            category: v.category || 'General',
            tags: v.tags || [],
            featured: v.featured,
            pinned: v.pinned,
            is_short: v.is_short,
            status: v.status as 'draft' | 'published',
            publish_date: v.publish_date,
            display_order: v.display_order
          }));
        }
      } catch (e) {
        console.warn('Failed fetching youtube_videos from Supabase, falling back to local storage');
      }
    }
    const list = getLocal<YouTubeVideo[]>('rxmed_youtube_videos', DEFAULT_YOUTUBE_VIDEOS);
    return list.sort((a, b) => a.display_order - b.display_order);
  },

  createYouTubeVideo: async (video: Omit<YouTubeVideo, 'id' | 'publish_date'>): Promise<YouTubeVideo> => {
    const list = await dbService.getYouTubeVideos();
    const newId = 'yt_vid_' + Math.random().toString(36).substring(2, 9);
    const newVideo: YouTubeVideo = {
      ...video,
      id: newId,
      publish_date: new Date().toISOString()
    };
    list.push(newVideo);
    setLocal('rxmed_youtube_videos', list);

    if (supabase) {
      try {
        await supabase.from('youtube_videos').insert({
          id: newId,
          title: video.title,
          youtube_url: video.youtube_url,
          embed_url: video.embed_url,
          thumbnail: video.thumbnail,
          description: video.description,
          category: video.category,
          tags: video.tags,
          featured: video.featured,
          pinned: video.pinned,
          is_short: video.is_short,
          status: video.status,
          display_order: video.display_order,
          publish_date: newVideo.publish_date
        });
      } catch (e) {
        console.warn('Failed saving youtube_video in Supabase');
      }
    }

    await dbService.logActivity('Create YouTube Video', 'YouTube Management', null, newVideo);
    return newVideo;
  },

  updateYouTubeVideo: async (id: string, video: YouTubeVideo): Promise<YouTubeVideo> => {
    const list = await dbService.getYouTubeVideos();
    const idx = list.findIndex(v => v.id === id);
    const oldVal = idx !== -1 ? list[idx] : null;
    if (idx !== -1) {
      list[idx] = video;
    }
    setLocal('rxmed_youtube_videos', list);

    if (supabase) {
      try {
        await supabase.from('youtube_videos').upsert({
          id: id,
          title: video.title,
          youtube_url: video.youtube_url,
          embed_url: video.embed_url,
          thumbnail: video.thumbnail,
          description: video.description,
          category: video.category,
          tags: video.tags,
          featured: video.featured,
          pinned: video.pinned,
          is_short: video.is_short,
          status: video.status,
          display_order: video.display_order,
          publish_date: video.publish_date || new Date().toISOString()
        });
      } catch (e) {
        console.warn('Failed saving youtube_video in Supabase');
      }
    }

    await dbService.logActivity('Update YouTube Video', 'YouTube Management', oldVal, video);
    return video;
  },

  deleteYouTubeVideo: async (id: string): Promise<boolean> => {
    const list = await dbService.getYouTubeVideos();
    const oldVal = list.find(v => v.id === id);
    const filtered = list.filter(v => v.id !== id);
    setLocal('rxmed_youtube_videos', filtered);

    if (supabase) {
      try {
        const { error } = await supabase.from('youtube_videos').delete().eq('id', id);
        if (error) {
          console.warn('Failed deleting youtube_video from Supabase:', error);
        }
      } catch (e) {
        console.warn('Failed deleting youtube_video from Supabase', e);
      }
    }

    // Automatically reject any pending drafts for this video to prevent zombie resurrection
    try {
      const drafts = await dbService.getDrafts();
      const pendingDrafts = drafts.filter(d => d.module === 'youtube_videos' && d.item_id === id && d.status === 'pending_review');
      for (const draft of pendingDrafts) {
        await dbService.updateDraftStatus(draft.id, 'rejected', 'The video was deleted directly from the YouTube panel.');
      }
    } catch (err) {
      console.warn('Failed to clean up pending drafts for deleted video', err);
    }

    await dbService.logActivity('Delete YouTube Video', 'YouTube Management', oldVal, null);
    return true;
  },

  // Homepage Sections Visibility and Reordering
  getHomepageSections: async (): Promise<HomepageSection[]> => {
    const list = getLocal<HomepageSection[]>('rxmed_homepage_sections', DEFAULT_HOMEPAGE_SECTIONS);
    return list.sort((a, b) => a.display_order - b.display_order);
  },

  updateHomepageSections: async (sections: HomepageSection[]): Promise<HomepageSection[]> => {
    setLocal('rxmed_homepage_sections', sections);
    await dbService.logActivity('Reorder Homepage Sections', 'Settings', null, sections);
    return sections;
  },

  // Counselling Plans
  getPlans: async (): Promise<CounsellingPlan[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('counselling_plans').select('*');
        if (!error && data) {
          return data.map(d => ({
            id: d.id,
            name: d.name,
            badge: d.badge || 'Guidance',
            price: Number(d.price),
            included_features: d.features || [],
            excluded_features: d.excluded_features || [],
            best_for: d.best_for || '',
            display_order: d.display_order || 1
          })).sort((a, b) => a.display_order - b.display_order);
        }
      } catch (e) {
        console.warn('Failed querying plans from Supabase');
      }
    }
    const plans = getLocal<CounsellingPlan[]>('rxmed_plans', DEFAULT_PLANS);
    return plans.sort((a, b) => a.display_order - b.display_order);
  },

  getPlanById: async (id: string): Promise<CounsellingPlan | undefined> => {
    const plans = await dbService.getPlans();
    return plans.find(p => p.id === id);
  },

  createPlan: async (plan: Omit<CounsellingPlan, 'id'>): Promise<CounsellingPlan> => {
    const plans = await dbService.getPlans();
    const newId = 'plan_' + Math.random().toString(36).substring(2, 9);
    const newPlan = { ...plan, id: newId };
    plans.push(newPlan);
    setLocal('rxmed_plans', plans);

    if (supabase) {
      try {
        await supabase.from('counselling_plans').insert({
          id: newId,
          name: plan.name,
          badge: plan.badge,
          price: plan.price,
          original_price: plan.price * 1.5,
          features: plan.included_features,
          excluded_features: plan.excluded_features,
          best_for: plan.best_for,
          display_order: plan.display_order,
          is_published: true
        });
      } catch (e) {
        console.warn('Supabase plan insertion failed');
      }
    }

    await dbService.logActivity('Create Counselling Plan', 'Plans', null, newPlan);
    return newPlan;
  },

  updatePlan: async (id: string, updatedPlan: CounsellingPlan): Promise<CounsellingPlan> => {
    const plans = await dbService.getPlans();
    const idx = plans.findIndex(p => p.id === id);
    const oldPlan = idx !== -1 ? plans[idx] : null;
    if (idx !== -1) {
      plans[idx] = updatedPlan;
    }
    setLocal('rxmed_plans', plans);

    if (supabase) {
      try {
        await supabase.from('counselling_plans').update({
          name: updatedPlan.name,
          badge: updatedPlan.badge,
          price: updatedPlan.price,
          features: updatedPlan.included_features,
          excluded_features: updatedPlan.excluded_features,
          best_for: updatedPlan.best_for,
          display_order: updatedPlan.display_order
        }).match({ id });
      } catch (e) {
        console.warn('Supabase plan update failed');
      }
    }

    await dbService.logActivity('Update Counselling Plan', 'Plans', oldPlan, updatedPlan);
    return updatedPlan;
  },

  deletePlan: async (id: string): Promise<boolean> => {
    const plans = await dbService.getPlans();
    const oldPlan = plans.find(p => p.id === id);
    const filtered = plans.filter(p => p.id !== id);
    setLocal('rxmed_plans', filtered);

    if (supabase) {
      try {
        const { error } = await supabase.from('counselling_plans').delete().eq('id', id);
        if (error) {
          console.warn('Failed deleting plan from Supabase:', error);
        }
      } catch (e) {
        console.warn('Supabase plan delete failed', e);
      }
    }

    // Automatically reject any pending drafts for this plan to prevent zombie resurrection
    try {
      const drafts = await dbService.getDrafts();
      const pendingDrafts = drafts.filter(d => d.module === 'counselling_plans' && d.item_id === id && d.status === 'pending_review');
      for (const draft of pendingDrafts) {
        await dbService.updateDraftStatus(draft.id, 'rejected', 'The plan was deleted directly from the admin panel.');
      }
    } catch (err) {
      console.warn('Failed to clean up pending drafts for deleted plan', err);
    }

    await dbService.logActivity('Delete Counselling Plan', 'Plans', oldPlan, null);
    return true;
  },

  // PDF Products
  getPDFs: async (): Promise<PDFProduct[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('pdf_products').select('*');
        if (!error && data) {
          return data.map(d => ({
            id: d.id,
            title: d.title,
            description: d.description || '',
            type: d.price > 0 ? 'bundle' : 'single',
            thumbnail_url: d.thumbnail || 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&q=80&w=600',
            price: Number(d.price),
            old_price: d.old_price !== undefined ? Number(d.old_price) : (Number(d.price) > 0 ? Number(d.price) * 3 : 199),
            discount: d.discount !== undefined ? Number(d.discount) : (Number(d.price) > 0 ? 66 : 100),
            featured: d.is_featured,
            storage_path: d.storage_path || '',
            created_at: d.created_at,
            // Extended fields with safe defaults
            subtitle: d.subtitle || '',
            category: d.category || '',
            course: d.course || 'MBBS',
            tags: Array.isArray(d.tags) ? d.tags : d.tags ? d.tags.split(',').map((t: string) => t.trim()) : [],
            seo_title: d.seo_title || d.title,
            seo_description: d.seo_description || d.description || '',
            display_order: Number(d.display_order || 1),
            status: d.status || 'published',
            best_seller: d.best_seller || false,
            downloads_count: Number(d.downloads_count || 0),
            preview_images: Array.isArray(d.preview_images) ? d.preview_images : d.preview_images ? d.preview_images.split(',').map((t: string) => t.trim()) : [],
            pdfs_included: Array.isArray(d.pdfs_included) ? d.pdfs_included : d.pdfs_included ? d.pdfs_included.split(',').map((t: string) => t.trim()) : [],
            savings: Number(d.savings || 0),
            drive_view_link: d.drive_view_link || '',
            publish_date: d.publish_date || d.created_at
          }));
        }
      } catch (e) {
        console.warn('Failed querying PDFs from Supabase');
      }
    }
    return getLocal<PDFProduct[]>('rxmed_pdfs', DEFAULT_PDFS);
  },

  getPDFById: async (id: string): Promise<PDFProduct | undefined> => {
    const pdfs = await dbService.getPDFs();
    return pdfs.find(p => p.id === id);
  },

  createPDF: async (pdf: Omit<PDFProduct, 'id' | 'created_at'>): Promise<PDFProduct> => {
    const pdfs = await dbService.getPDFs();
    const newId = 'pdf_' + Math.random().toString(36).substring(2, 9);
    const newPDF = { 
      ...pdf, 
      id: newId,
      created_at: new Date().toISOString()
    };
    pdfs.push(newPDF);
    setLocal('rxmed_pdfs', pdfs);

    if (supabase) {
      try {
        await supabase.from('pdf_products').insert({
          id: newId,
          title: pdf.title,
          description: pdf.description,
          category: pdf.price > 0 ? 'paid' : 'free',
          price: pdf.price,
          storage_path: pdf.storage_path,
          thumbnail: pdf.thumbnail_url,
          is_featured: pdf.featured,
          is_published: pdf.status === 'published',
          drive_view_link: pdf.drive_view_link,
          // Extended fields
          subtitle: pdf.subtitle,
          course: pdf.course,
          tags: pdf.tags,
          seo_title: pdf.seo_title,
          seo_description: pdf.seo_description,
          display_order: pdf.display_order,
          status: pdf.status,
          best_seller: pdf.best_seller,
          downloads_count: pdf.downloads_count,
          preview_images: pdf.preview_images,
          pdfs_included: pdf.pdfs_included,
          savings: pdf.savings,
          publish_date: pdf.publish_date
        });
      } catch (e) {
        console.warn('Supabase PDF insert failed');
      }
    }

    await dbService.logActivity('Create PDF Product', 'Products', null, newPDF);
    return newPDF;
  },

  updatePDF: async (id: string, updatedPDF: PDFProduct): Promise<PDFProduct> => {
    const pdfs = await dbService.getPDFs();
    const idx = pdfs.findIndex(p => p.id === id);
    const oldPDF = idx !== -1 ? pdfs[idx] : null;
    if (idx !== -1) {
      pdfs[idx] = updatedPDF;
    }
    setLocal('rxmed_pdfs', pdfs);

    if (supabase) {
      try {
        await supabase.from('pdf_products').update({
          title: updatedPDF.title,
          description: updatedPDF.description,
          category: updatedPDF.price > 0 ? 'paid' : 'free',
          price: updatedPDF.price,
          storage_path: updatedPDF.storage_path,
          thumbnail: updatedPDF.thumbnail_url,
          is_featured: updatedPDF.featured,
          is_published: updatedPDF.status === 'published',
          drive_view_link: updatedPDF.drive_view_link,
          // Extended fields
          subtitle: updatedPDF.subtitle,
          course: updatedPDF.course,
          tags: updatedPDF.tags,
          seo_title: updatedPDF.seo_title,
          seo_description: updatedPDF.seo_description,
          display_order: updatedPDF.display_order,
          status: updatedPDF.status,
          best_seller: updatedPDF.best_seller,
          downloads_count: updatedPDF.downloads_count,
          preview_images: updatedPDF.preview_images,
          pdfs_included: updatedPDF.pdfs_included,
          savings: updatedPDF.savings,
          publish_date: updatedPDF.publish_date
        }).match({ id });
      } catch (e) {
        console.warn('Supabase PDF update failed');
      }
    }

    await dbService.logActivity('Update PDF Product', 'Products', oldPDF, updatedPDF);
    return updatedPDF;
  },

  deletePDF: async (id: string): Promise<boolean> => {
    const pdfs = await dbService.getPDFs();
    const oldPDF = pdfs.find(p => p.id === id);
    const filtered = pdfs.filter(p => p.id !== id);
    setLocal('rxmed_pdfs', filtered);

    if (supabase) {
      try {
        const { error } = await supabase.from('pdf_products').delete().eq('id', id);
        if (error) {
          console.warn('Failed deleting PDF from Supabase:', error);
        }
      } catch (e) {
        console.warn('Supabase PDF delete failed', e);
      }
    }

    // Automatically reject any pending drafts for this PDF to prevent zombie resurrection
    try {
      const drafts = await dbService.getDrafts();
      const pendingDrafts = drafts.filter(d => (d.module === 'pdf_products' || d.module === 'pdf_bundles') && d.item_id === id && d.status === 'pending_review');
      for (const draft of pendingDrafts) {
        await dbService.updateDraftStatus(draft.id, 'rejected', 'The product was deleted directly from the admin panel.');
      }
    } catch (err) {
      console.warn('Failed to clean up pending drafts for deleted PDF', err);
    }

    await dbService.logActivity('Delete PDF Product', 'Products', oldPDF, null);
    return true;
  },

  // Booking Requests
  getBookings: async (): Promise<BookingRequest[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('booking_requests').select('*');
        if (!error && data) {
          return data.map(d => ({
            id: d.id,
            student_name: d.student_name,
            email: d.email,
            phone: d.phone,
            selected_plan: d.plan_name,
            exam: d.exam,
            rank: d.rank,
            marks: d.marks,
            category: d.category,
            preferred_course: d.preferred_course,
            preferred_college: d.preferred_college || '',
            question: d.question || '',
            status: d.status as BookingRequest['status'],
            admin_notes: d.admin_notes || '',
            created_at: d.created_at
          })).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        }
      } catch (e) {
        console.warn('Failed querying bookings from Supabase');
      }
    }
    return getLocal<BookingRequest[]>('rxmed_bookings', []);
  },

  getBookingById: async (id: string): Promise<BookingRequest | undefined> => {
    const bookings = await dbService.getBookings();
    return bookings.find(b => b.id === id);
  },

  createBooking: async (booking: Omit<BookingRequest, 'id' | 'status' | 'created_at' | 'admin_notes'>): Promise<BookingRequest> => {
    const bookings = await dbService.getBookings();
    const newId = 'book_' + Math.random().toString(36).substring(2, 9);
    const newBooking: BookingRequest = {
      ...booking,
      id: newId,
      status: 'pending',
      admin_notes: '',
      created_at: new Date().toISOString()
    };
    bookings.unshift(newBooking);
    setLocal('rxmed_bookings', bookings);

    if (supabase) {
      try {
        await supabase.from('booking_requests').insert({
          id: newId,
          plan_name: booking.selected_plan,
          student_name: booking.student_name,
          phone: booking.phone,
          email: booking.email,
          exam: booking.exam,
          rank: booking.rank,
          marks: booking.marks,
          category: booking.category,
          preferred_course: booking.preferred_course,
          preferred_college: booking.preferred_college,
          question: booking.question,
          status: 'pending',
          admin_notes: ''
        });
      } catch (e) {
        console.warn('Supabase booking insert failed');
      }
    }

    return newBooking;
  },

  updateBooking: async (id: string, status: BookingRequest['status'], adminNotes: string): Promise<BookingRequest | undefined> => {
    const bookings = await dbService.getBookings();
    const idx = bookings.findIndex(b => b.id === id);
    const oldBooking = idx !== -1 ? { ...bookings[idx] } : null;
    if (idx !== -1) {
      bookings[idx].status = status;
      bookings[idx].admin_notes = adminNotes;
      setLocal('rxmed_bookings', bookings);

      if (supabase) {
        try {
          await supabase.from('booking_requests').update({
            status,
            admin_notes: adminNotes
          }).match({ id });
        } catch (e) {
          console.warn('Supabase booking update failed');
        }
      }

      await dbService.logActivity('Update Booking Status', 'Bookings', oldBooking, bookings[idx]);
      return bookings[idx];
    }
    return undefined;
  },

  deleteBooking: async (id: string): Promise<boolean> => {
    const bookings = await dbService.getBookings();
    const oldBooking = bookings.find(b => b.id === id);
    const filtered = bookings.filter(b => b.id !== id);
    setLocal('rxmed_bookings', filtered);

    if (supabase) {
      try {
        await supabase.from('booking_requests').delete().match({ id });
      } catch (e) {
        console.warn('Supabase booking delete failed');
      }
    }

    await dbService.logActivity('Delete Booking Request', 'Bookings', oldBooking, null);
    return true;
  },

  // Contact Messages
  getContacts: async (): Promise<ContactMessage[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('contact_messages').select('*');
        if (!error && data) {
          return data.map(d => ({
            id: d.id,
            name: d.name,
            email: d.email,
            phone: d.phone,
            message: d.message,
            status: d.status as ContactMessage['status'],
            created_at: d.created_at
          })).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        }
      } catch (e) {
        console.warn('Failed querying contacts from Supabase');
      }
    }
    return getLocal<ContactMessage[]>('rxmed_messages', []);
  },

  createContact: async (msg: Omit<ContactMessage, 'id' | 'status' | 'created_at'>): Promise<ContactMessage> => {
    const contacts = await dbService.getContacts();
    const newId = 'contact_' + Math.random().toString(36).substring(2, 9);
    const newContact: ContactMessage = {
      ...msg,
      id: newId,
      status: 'pending',
      created_at: new Date().toISOString()
    };
    contacts.unshift(newContact);
    setLocal('rxmed_messages', contacts);

    if (supabase) {
      try {
        await supabase.from('contact_messages').insert({
          id: newId,
          name: msg.name,
          email: msg.email,
          phone: msg.phone,
          message: msg.message,
          status: 'pending'
        });
      } catch (e) {
        console.warn('Supabase contact insert failed');
      }
    }

    return newContact;
  },

  updateContactStatus: async (id: string, status: ContactMessage['status']): Promise<ContactMessage | undefined> => {
    const contacts = await dbService.getContacts();
    const idx = contacts.findIndex(c => c.id === id);
    const oldContact = idx !== -1 ? { ...contacts[idx] } : null;
    if (idx !== -1) {
      contacts[idx].status = status;
      setLocal('rxmed_messages', contacts);

      if (supabase) {
        try {
          await supabase.from('contact_messages').update({ status }).match({ id });
        } catch (e) {
          console.warn('Supabase contact update failed');
        }
      }

      await dbService.logActivity('Update Message Status', 'Contacts', oldContact, contacts[idx]);
      return contacts[idx];
    }
    return undefined;
  },

  deleteContact: async (id: string): Promise<boolean> => {
    const contacts = await dbService.getContacts();
    const oldContact = contacts.find(c => c.id === id);
    const filtered = contacts.filter(c => c.id !== id);
    setLocal('rxmed_messages', filtered);

    if (supabase) {
      try {
        await supabase.from('contact_messages').delete().match({ id });
      } catch (e) {
        console.warn('Supabase contact delete failed');
      }
    }

    await dbService.logActivity('Delete Message Enquiry', 'Contacts', oldContact, null);
    return true;
  },

  // Admin Users management (Super Admin exclusive)
  getAdmins: async (): Promise<User[]> => {
    const localUsers = getLocal<User[]>('rxmed_users', DEFAULT_USERS);
    // Ensure all 3 super admins are present and have correct credentials
    const targetSuperAdmins = [
      {
        id: '1',
        email: 'sagar03sh@gmail.com',
        name: 'Sagar Sir (Super Admin)',
        role: 'super_admin' as const,
        phone: '9123456789',
        status: 'active' as const,
        password: 'shsshs942'
      },
      {
        id: 'super_admin_akash',
        email: 'akashgoudapatil8@gmail.com',
        name: 'Akash Goudapatil (Super Admin)',
        role: 'super_admin' as const,
        phone: '9123456780',
        status: 'active' as const,
        password: 'Akash@008'
      },
      {
        id: 'super_admin_ravi',
        email: 'whitecoatkannadiga@gmail.com',
        name: 'SAMARTH DHAVALESHWAR',
        role: 'super_admin' as const,
        phone: '9123456781',
        status: 'active' as const,
        password: 'Ravi@948'
      }
    ];

    targetSuperAdmins.forEach(target => {
      const idx = localUsers.findIndex(u => u.email.toLowerCase() === target.email.toLowerCase());
      if (idx !== -1) {
        localUsers[idx].password = target.password;
        localUsers[idx].role = 'super_admin';
        localUsers[idx].status = 'active';
        localUsers[idx].name = target.name;
      } else {
        localUsers.unshift({
          ...target,
          created_at: new Date().toISOString()
        });
      }
    });

    if (supabase) {
      try {
        const { data, error } = await supabase.from('users').select('*');
        if (!error && data && data.length > 0) {
          data.forEach((d: any) => {
            const idx = localUsers.findIndex(u => u.email.toLowerCase() === d.email.toLowerCase());
            if (idx !== -1) {
              localUsers[idx] = {
                ...localUsers[idx],
                id: d.id,
                name: d.name,
                role: d.role as UserRole,
                phone: d.phone || '',
                status: d.status as 'active' | 'disabled',
                created_at: d.created_at || localUsers[idx].created_at
              };
            } else {
              localUsers.push({
                id: d.id,
                email: d.email,
                name: d.name,
                role: d.role as UserRole,
                phone: d.phone || '',
                status: d.status as 'active' | 'disabled',
                created_at: d.created_at || new Date().toISOString(),
                password: 'admin123'
              });
            }
          });
        }
      } catch (e) {
        console.warn('Failed querying users from Supabase, using local state', e);
      }
    }

    setLocal('rxmed_users', localUsers);
    return localUsers;
  },

  createAdmin: async (admin: Omit<User, 'id' | 'created_at'>): Promise<User> => {
    const admins = await dbService.getAdmins();
    const newId = 'admin_' + Math.random().toString(36).substring(2, 9);
    const newAdmin: User = {
      ...admin,
      id: newId,
      created_at: new Date().toISOString(),
      password: 'admin123'
    };
    admins.push(newAdmin);
    setLocal('rxmed_users', admins);

    if (supabase) {
      try {
        // First provision the profile row
        await supabase.from('users').insert({
          id: newId,
          email: admin.email,
          name: admin.name,
          role: admin.role,
          phone: admin.phone,
          status: admin.status,
          permissions: []
        });

        // Best effort invite / registration
        await supabase.auth.signUp({
          email: admin.email,
          password: 'admin123',
          options: {
            data: {
              name: admin.name,
              role: admin.role,
              phone: admin.phone
            }
          }
        });
      } catch (e) {
        console.warn('Supabase signup creation skipped or failed');
      }
    }

    await dbService.logActivity('Account Created', 'Users', null, newAdmin);
    return newAdmin;
  },

  updateAdminStatus: async (id: string, status: User['status']): Promise<User | undefined> => {
    const admins = await dbService.getAdmins();
    const idx = admins.findIndex(a => a.id === id);
    const oldUser = idx !== -1 ? { ...admins[idx] } : null;
    if (idx !== -1) {
      if (oldUser?.role === 'super_admin') {
        console.warn('Super admin account status cannot be modified');
        return admins[idx];
      }
      admins[idx].status = status;
      setLocal('rxmed_users', admins);

      if (supabase) {
        try {
          await supabase.from('users').update({ status }).match({ id });
        } catch (e) {
          console.warn('Supabase status update failed');
        }
      }

      await dbService.logActivity(
        status === 'active' ? 'Account Enabled' : 'Account Disabled',
        'Users',
        oldUser,
        admins[idx]
      );
      return admins[idx];
    }
    return undefined;
  },

  updateAdminRole: async (id: string, role: User['role']): Promise<User | undefined> => {
    const admins = await dbService.getAdmins();
    const idx = admins.findIndex(a => a.id === id);
    const oldUser = idx !== -1 ? { ...admins[idx] } : null;
    if (idx !== -1) {
      if (oldUser?.role === 'super_admin') {
        console.warn('Super admin role level cannot be downgraded');
        return admins[idx];
      }
      admins[idx].role = role;
      setLocal('rxmed_users', admins);

      if (supabase) {
        try {
          await supabase.from('users').update({ role }).match({ id });
        } catch (e) {
          console.warn('Supabase role update failed');
        }
      }

      await dbService.logActivity('Permissions Updated', 'Users', oldUser, admins[idx]);
      return admins[idx];
    }
    return undefined;
  },

  deleteAdmin: async (id: string): Promise<boolean> => {
    const admins = await dbService.getAdmins();
    const oldUser = admins.find(a => a.id === id);
    if (id === '1' || oldUser?.role === 'super_admin') return false; // Protect super admins
    const filtered = admins.filter(a => a.id !== id);
    setLocal('rxmed_users', filtered);

    if (supabase) {
      try {
        await supabase.from('users').delete().match({ id });
      } catch (e) {
        console.warn('Supabase user profile deletion failed');
      }
    }

    await dbService.logActivity('Account Deleted', 'Users', oldUser, null);
    return true;
  },

  updateAdminPassword: async (id: string, password: string): Promise<User | undefined> => {
    const admins = await dbService.getAdmins();
    const idx = admins.findIndex(a => a.id === id);
    const oldUser = idx !== -1 ? { ...admins[idx] } : null;
    if (idx !== -1) {
      admins[idx].password = password;
      setLocal('rxmed_users', admins);

      if (supabase) {
        try {
          const { data: { user: currentUser } } = await supabase.auth.getUser();
          if (currentUser && id === currentUser.id) {
            await supabase.auth.updateUser({ password });
          }
        } catch (e) {
          console.warn('Supabase user password update failed');
        }
      }

      await dbService.logActivity('Password Changed', 'Users', oldUser, null);
      return admins[idx];
    }
    return undefined;
  },

  // Storage files upload (supports logos, hero-images, pdf-thumbnails, pdf-files)
  uploadFile: async (bucket: string, file: File): Promise<string> => {
    if (supabase) {
      try {
        const filePath = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
        const { data, error } = await supabase.storage.from(bucket).upload(filePath, file);
        if (!error && data) {
          const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(filePath);
          return publicUrlData.publicUrl;
        }
      } catch (e) {
        console.warn(`Storage upload into ${bucket} failed, falling back to base64`);
      }
    }
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  },

  // ==========================================
  // APPROVAL WORKFLOW & CHANGE MANAGEMENT SERVICES
  // ==========================================

  getApprovalConfig: async (): Promise<ApprovalWorkflowConfig> => {
    const DEFAULT_CONFIG: ApprovalWorkflowConfig = {
      id: 'approval_config_1',
      module_approvals: {
        website_settings: true,
        homepage_content: true,
        hero_banner: true,
        pdf_products: true,
        pdf_bundles: true,
        counselling_plans: true,
        contact_details: false,
        announcements: true,
        seo_settings: false,
        branding: true,
        feature_flags: false,
        youtube_videos: false,
        youtube_channel: false,
        homepage_sections: false,
        about_page: true,
        contact_page: true,
        navigation_menu: true
      },
      require_approval_all: false,
      auto_publish_trusted: false,
      enable_version_history: true,
      max_versions: 20,
      require_comment_rejection: true,
      require_comment_approval: false,
      enable_scheduled_publishing: true
    };

    if (supabase) {
      try {
        const { data, error } = await supabase.from('approval_workflow_config').select('*').limit(1).single();
        if (!error && data) {
          return data as ApprovalWorkflowConfig;
        }
      } catch (e) {
        console.warn('Failed querying approval config from Supabase, using local state');
      }
    }
    return getLocal<ApprovalWorkflowConfig>('rxmed_approval_config', DEFAULT_CONFIG);
  },

  updateApprovalConfig: async (config: Partial<ApprovalWorkflowConfig>): Promise<ApprovalWorkflowConfig> => {
    const current = await dbService.getApprovalConfig();
    const updated = { ...current, ...config };
    setLocal('rxmed_approval_config', updated);

    if (supabase) {
      try {
        await supabase.from('approval_workflow_config').upsert(updated);
      } catch (e) {
        console.warn('Supabase approval config upsert failed');
      }
    }

    await dbService.logActivity('Update Approval Workflow Settings', 'Settings', current, updated);
    return updated;
  },

  getDefaultPermissions: (role: UserRole): AdminPermissions['permissions'] => {
    const isSuperAdmin = role === 'super_admin';
    const isAdmin = role === 'admin';
    const isSubAdmin = role === 'sub_admin';

    return {
      view: true,
      create: !isSubAdmin,
      edit: true,
      delete: isSuperAdmin || isAdmin,
      approve: isSuperAdmin,
      publish: isSuperAdmin,

      dashboard: {
        view_dashboard: true
      },
      website_management: {
        view_website: true,
        edit_website: isSuperAdmin || isAdmin,
        manage_homepage: isSuperAdmin || isAdmin,
        manage_hero_banner: isSuperAdmin || isAdmin,
        manage_footer: isSuperAdmin || isAdmin,
        manage_about: isSuperAdmin || isAdmin,
        manage_contact: isSuperAdmin || isAdmin,
        manage_quick_links: isSuperAdmin || isAdmin,
        manage_branding: isSuperAdmin || isAdmin,
        manage_seo: isSuperAdmin,
        publish_website: isSuperAdmin
      },
      free_pdfs: {
        view: true,
        upload: isSuperAdmin || isAdmin,
        edit: isSuperAdmin || isAdmin,
        delete: isSuperAdmin || isAdmin,
        publish: isSuperAdmin,
        feature: isSuperAdmin || isAdmin
      },
      paid_pdfs: {
        view: true,
        upload: isSuperAdmin || isAdmin,
        edit: isSuperAdmin || isAdmin,
        delete: isSuperAdmin || isAdmin,
        publish: isSuperAdmin,
        feature: isSuperAdmin || isAdmin
      },
      pdf_bundles: {
        view: true,
        create: isSuperAdmin || isAdmin,
        edit: isSuperAdmin || isAdmin,
        delete: isSuperAdmin || isAdmin,
        publish: isSuperAdmin,
        feature: isSuperAdmin || isAdmin
      },
      youtube_management: {
        view_videos: true,
        add_videos: isSuperAdmin || isAdmin,
        edit_videos: isSuperAdmin || isAdmin,
        delete_videos: isSuperAdmin || isAdmin,
        publish_videos: isSuperAdmin,
        feature_videos: isSuperAdmin || isAdmin,
        change_channel_info: isSuperAdmin || isAdmin,
        change_homepage_button: isSuperAdmin || isAdmin,
        manage_playlist: isSuperAdmin || isAdmin,
        manage_shorts: isSuperAdmin || isAdmin
      },
      counselling_plans: {
        view: true,
        add: isSuperAdmin || isAdmin,
        edit: isSuperAdmin || isAdmin,
        delete: isSuperAdmin || isAdmin,
        publish: isSuperAdmin,
        feature: isSuperAdmin || isAdmin
      },
      booking_requests: {
        view: true,
        update_status: isSuperAdmin || isAdmin,
        export: isSuperAdmin || isAdmin,
        delete: isSuperAdmin
      },
      message_enquiries: {
        view: true,
        reply: isSuperAdmin || isAdmin,
        close: isSuperAdmin || isAdmin,
        delete: isSuperAdmin
      },
      reports: {
        view: true,
        export_csv: isSuperAdmin || isAdmin,
        export_excel: isSuperAdmin || isAdmin,
        print: true
      },
      admin_management: {
        view_admins: isSuperAdmin,
        create_admin: isSuperAdmin,
        edit_admin: isSuperAdmin,
        delete_admin: isSuperAdmin,
        reset_password: isSuperAdmin,
        disable_account: isSuperAdmin,
        enable_account: isSuperAdmin,
        assign_permissions: isSuperAdmin
      },
      website_settings: {
        view: isSuperAdmin || isAdmin,
        edit: isSuperAdmin || isAdmin,
        publish: isSuperAdmin
      },
      advanced_settings: {
        view: isSuperAdmin,
        edit: isSuperAdmin
      },
      social_media: {
        view: true,
        edit: isSuperAdmin || isAdmin,
        manage_links: isSuperAdmin || isAdmin,
        toggle_visibility: isSuperAdmin || isAdmin
      },
      announcements: {
        view: true,
        create: isSuperAdmin || isAdmin,
        edit: isSuperAdmin || isAdmin,
        delete: isSuperAdmin,
        publish: isSuperAdmin,
        toggle_active: isSuperAdmin || isAdmin
      },
      approval_workflow: {
        view_requests: true,
        approve_requests: isSuperAdmin,
        reject_requests: isSuperAdmin,
        publish_requests: isSuperAdmin,
        configure_workflow: isSuperAdmin,
        view_history: true
      },
      role_access_management: {
        view_roles: isSuperAdmin,
        manage_roles: isSuperAdmin,
        edit_permissions: isSuperAdmin,
        create_templates: isSuperAdmin,
        apply_templates: isSuperAdmin,
        manage_temporary_access: isSuperAdmin,
        view_audit_trail: isSuperAdmin
      },
      analytics: {
        view_dashboard: isSuperAdmin || isAdmin,
        view_traffic: isSuperAdmin || isAdmin,
        view_sales: isSuperAdmin || isAdmin,
        export_analytics: isSuperAdmin,
        configure_tracking: isSuperAdmin
      },
      storage: {
        view_files: isSuperAdmin || isAdmin,
        upload_files: isSuperAdmin || isAdmin,
        delete_files: isSuperAdmin,
        configure_buckets: isSuperAdmin
      },
      database_tools: {
        view_schema: isSuperAdmin,
        run_migrations: isSuperAdmin,
        database_backup: isSuperAdmin,
        database_restore: isSuperAdmin,
        execute_query: isSuperAdmin
      },
      system_information: {
        view_status: isSuperAdmin,
        view_server_logs: isSuperAdmin,
        view_versions: isSuperAdmin
      },
      activity_logs: {
        view_logs: isSuperAdmin,
        export_logs: isSuperAdmin,
        clear_logs: isSuperAdmin
      },
      feature_flags: {
        view_flags: isSuperAdmin,
        toggle_flags: isSuperAdmin,
        create_flags: isSuperAdmin,
        delete_flags: isSuperAdmin
      },
      maintenance_mode: {
        view_status: isSuperAdmin,
        toggle_maintenance: isSuperAdmin,
        configure_message: isSuperAdmin,
        bypass_maintenance: isSuperAdmin
      },
      backup_restore: {
        view_backups: isSuperAdmin,
        create_backup: isSuperAdmin,
        restore_backup: isSuperAdmin,
        delete_backup: isSuperAdmin,
        schedule_backups: isSuperAdmin
      },
      email_settings: {
        view_config: isSuperAdmin,
        edit_config: isSuperAdmin,
        send_test_email: isSuperAdmin,
        toggle_notifications: isSuperAdmin
      },
      whatsapp_settings: {
        view_config: isSuperAdmin,
        edit_config: isSuperAdmin,
        send_test_whatsapp: isSuperAdmin,
        toggle_whatsapp_notifications: isSuperAdmin
      },
      notification_management: {
        view_notifications: true,
        create_notification: isSuperAdmin || isAdmin,
        edit_notification: isSuperAdmin || isAdmin,
        delete_notification: isSuperAdmin,
        send_notification: isSuperAdmin || isAdmin
      }
    };
  },

  getAdminPermissionsList: async (): Promise<AdminPermissions[]> => {
    const admins = await dbService.getAdmins();
    const localPermissions = getLocal<AdminPermissions[]>('rxmed_admin_permissions', []);

    // Sync / populate list
    const list = admins.map(admin => {
      const existing = localPermissions.find(p => p.id === admin.id);
      if (existing) {
        // keep role synced
        existing.role = admin.role;
        existing.permissions = {
          ...dbService.getDefaultPermissions(admin.role),
          ...existing.permissions
        };
        return existing;
      }

      // Default permissions based on role
      return {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        permissions: dbService.getDefaultPermissions(admin.role)
      };
    });

    setLocal('rxmed_admin_permissions', list);

    if (supabase) {
      try {
        const { data, error } = await supabase.from('admin_permissions').select('*');
        if (!error && data && data.length > 0) {
          return data as AdminPermissions[];
        }
      } catch (e) {
        console.warn('Failed querying admin permissions from Supabase');
      }
    }

    return list;
  },

  getAdminPermissions: async (userId: string): Promise<AdminPermissions | undefined> => {
    const list = await dbService.getAdminPermissionsList();
    return list.find(p => p.id === userId);
  },

  updateAdminPermissions: async (userId: string, permissions: AdminPermissions['permissions']): Promise<AdminPermissions | undefined> => {
    const list = await dbService.getAdminPermissionsList();
    const idx = list.findIndex(p => p.id === userId);
    if (idx !== -1) {
      const oldVal = { ...list[idx] };
      list[idx].permissions = permissions;
      setLocal('rxmed_admin_permissions', list);

      if (supabase) {
        try {
          await supabase.from('admin_permissions').upsert(list[idx]);
        } catch (e) {
          console.warn('Supabase permissions upsert failed');
        }
      }

      await dbService.logActivity('Update Admin Permission Profile', 'Users', oldVal, list[idx]);
      return list[idx];
    }
    return undefined;
  },

  getDrafts: async (): Promise<ContentDraft[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('content_drafts').select('*').order('updated_at', { ascending: false });
        if (!error && data) {
          return data as ContentDraft[];
        }
      } catch (e) {
        console.warn('Failed querying drafts from Supabase');
      }
    }
    return getLocal<ContentDraft[]>('rxmed_drafts', []);
  },

  getDraftById: async (id: string): Promise<ContentDraft | undefined> => {
    const drafts = await dbService.getDrafts();
    return drafts.find(d => d.id === id);
  },

  createDraft: async (draft: Omit<ContentDraft, 'id' | 'created_at' | 'updated_at'>): Promise<ContentDraft> => {
    const drafts = await dbService.getDrafts();
    const newId = 'draft_' + Math.random().toString(36).substring(2, 9);
    const newDraft: ContentDraft = {
      ...draft,
      id: newId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    drafts.unshift(newDraft);
    setLocal('rxmed_drafts', drafts);

    if (supabase) {
      try {
        await supabase.from('content_drafts').insert(newDraft);
      } catch (e) {
        console.warn('Supabase draft insert failed');
      }
    }

    // Add activity log
    await dbService.logActivity('Draft Created', 'Approval Workflow', null, { id: newId, module: draft.module, title: draft.title });

    // Send notification to super admins
    await dbService.createNotification({
      recipient_id: 'all_super_admins',
      sender_id: draft.requested_by_id,
      sender_name: draft.requested_by_name,
      title: 'New Proposed Change Pending Review',
      message: `${draft.requested_by_name} submitted a new draft for ${draft.module.replace('_', ' ')}: "${draft.title}".`,
      draft_id: newId,
      status: 'unread'
    });

    return newDraft;
  },

  updateDraft: async (id: string, proposedData: any, comments?: string): Promise<ContentDraft | undefined> => {
    const drafts = await dbService.getDrafts();
    const idx = drafts.findIndex(d => d.id === id);
    if (idx !== -1) {
      const old = { ...drafts[idx] };
      drafts[idx].proposed_data = proposedData;
      drafts[idx].updated_at = new Date().toISOString();
      if (comments !== undefined) {
        drafts[idx].comments = comments;
      }
      setLocal('rxmed_drafts', drafts);

      if (supabase) {
        try {
          await supabase.from('content_drafts').update({
            proposed_data: proposedData,
            updated_at: drafts[idx].updated_at,
            comments: drafts[idx].comments
          }).eq('id', id);
        } catch (e) {
          console.warn('Supabase draft update failed');
        }
      }

      await dbService.logActivity('Draft Updated', 'Approval Workflow', old, drafts[idx]);
      return drafts[idx];
    }
    return undefined;
  },

  submitDraftForReview: async (id: string): Promise<ContentDraft | undefined> => {
    const drafts = await dbService.getDrafts();
    const idx = drafts.findIndex(d => d.id === id);
    if (idx !== -1) {
      drafts[idx].status = 'pending_review';
      drafts[idx].updated_at = new Date().toISOString();
      setLocal('rxmed_drafts', drafts);

      if (supabase) {
        try {
          await supabase.from('content_drafts').update({
            status: 'pending_review',
            updated_at: drafts[idx].updated_at
          }).eq('id', id);
        } catch (e) {
          console.warn('Supabase draft submit failed');
        }
      }

      await dbService.logActivity('Draft Submitted', 'Approval Workflow', null, { id, module: drafts[idx].module });

      // Notify super admins
      await dbService.createNotification({
        recipient_id: 'all_super_admins',
        sender_id: drafts[idx].requested_by_id,
        sender_name: drafts[idx].requested_by_name,
        title: 'Draft Submitted for Approval',
        message: `${drafts[idx].requested_by_name} requested review for "${drafts[idx].title}".`,
        draft_id: id,
        status: 'unread'
      });

      return drafts[idx];
    }
    return undefined;
  },

  updateDraftStatus: async (
    id: string,
    status: DraftStatus,
    comments?: string,
    scheduledPublishTime?: string,
    actionUser?: { id: string; name: string }
  ): Promise<ContentDraft | undefined> => {
    const drafts = await dbService.getDrafts();
    const idx = drafts.findIndex(d => d.id === id);
    if (idx !== -1) {
      const oldDraft = { ...drafts[idx] };
      drafts[idx].status = status;
      drafts[idx].updated_at = new Date().toISOString();
      if (comments) drafts[idx].comments = comments;
      if (scheduledPublishTime) drafts[idx].scheduled_publish_time = scheduledPublishTime;

      setLocal('rxmed_drafts', drafts);

      if (supabase) {
        try {
          await supabase.from('content_drafts').update({
            status,
            updated_at: drafts[idx].updated_at,
            comments,
            scheduled_publish_time: scheduledPublishTime
          }).eq('id', id);
        } catch (e) {
          console.warn('Supabase draft status update failed');
        }
      }

      // Add audit log activity
      const actionName = status === 'approved' ? 'Draft Approved' : status === 'rejected' ? 'Draft Rejected' : status === 'published' ? 'Published' : 'Draft Status Change';
      await dbService.logActivity(actionName, 'Approval Workflow', oldDraft, drafts[idx]);

      // If approved or rejected or comments requested, notify the author
      if (actionUser) {
        await dbService.createNotification({
          recipient_id: drafts[idx].requested_by_id,
          sender_id: actionUser.id,
          sender_name: actionUser.name,
          title: `Draft ${status.toUpperCase()}`,
          message: `Your draft "${drafts[idx].title}" was ${status}. Comments: ${comments || 'No comment provided.'}`,
          draft_id: id,
          status: 'unread'
        });

        if (comments) {
          await dbService.createComment({
            draft_id: id,
            author_id: actionUser.id,
            author_name: actionUser.name,
            author_role: 'super_admin',
            comment: comments,
            type: status === 'rejected' ? 'rejection_reason' : 'general'
          });
        }
      }

      // If status is published, trigger actual content deployment/publishing!
      if (status === 'published') {
        await dbService.publishDraftContent(drafts[idx], actionUser);
      }

      return drafts[idx];
    }
    return undefined;
  },

  publishDraftContent: async (draft: ContentDraft, actionUser?: { id: string; name: string }) => {
    const author = actionUser || { id: '1', name: 'Sagar Sir (Super Admin)' };
    const pData = draft.proposed_data;

    // Apply the change directly to the live table based on the module!
    if (draft.module === 'website_settings' || draft.module === 'contact_details' || draft.module === 'branding') {
      await dbService.updateSettings(pData);
    } else if (draft.module === 'announcements') {
      await dbService.updateAnnouncement(pData);
    } else if (draft.module === 'hero_banner' || draft.module === 'homepage_content') {
      // These are parts of settings
      const settings = await dbService.getSettings();
      const updatedSettings = { ...settings, ...pData };
      await dbService.updateSettings(updatedSettings);
    } else if (draft.module === 'counselling_plans') {
      if (draft.item_id) {
        if (!pData || (typeof pData === 'object' && Object.keys(pData).length === 0)) {
          await dbService.deletePlan(draft.item_id);
        } else {
          await dbService.updatePlan(draft.item_id, pData);
        }
      } else {
        const created = await dbService.createPlan(pData);
        // Bind the item_id so they match in draft too
        draft.item_id = created.id;
        const drafts = getLocal<ContentDraft[]>('rxmed_drafts', []);
        const dIdx = drafts.findIndex(d => d.id === draft.id);
        if (dIdx !== -1) {
          drafts[dIdx].item_id = created.id;
          setLocal('rxmed_drafts', drafts);
        }
      }
    } else if (draft.module === 'pdf_products' || draft.module === 'pdf_bundles') {
      if (draft.item_id) {
        if (!pData || (typeof pData === 'object' && Object.keys(pData).length === 0)) {
          await dbService.deletePDF(draft.item_id);
        } else {
          await dbService.updatePDF(draft.item_id, pData);
        }
      } else {
        const created = await dbService.createPDF(pData);
        draft.item_id = created.id;
        const drafts = getLocal<ContentDraft[]>('rxmed_drafts', []);
        const dIdx = drafts.findIndex(d => d.id === draft.id);
        if (dIdx !== -1) {
          drafts[dIdx].item_id = created.id;
          setLocal('rxmed_drafts', drafts);
        }
      }
    } else if (draft.module === 'youtube_videos') {
      if (draft.item_id) {
        if (!pData || (typeof pData === 'object' && Object.keys(pData).length === 0)) {
          await dbService.deleteYouTubeVideo(draft.item_id);
        } else {
          await dbService.updateYouTubeVideo(draft.item_id, pData);
        }
      } else {
        const created = await dbService.createYouTubeVideo(pData);
        draft.item_id = created.id;
        const drafts = getLocal<ContentDraft[]>('rxmed_drafts', []);
        const dIdx = drafts.findIndex(d => d.id === draft.id);
        if (dIdx !== -1) {
          drafts[dIdx].item_id = created.id;
          setLocal('rxmed_drafts', drafts);
        }
      }
    } else if (draft.module === 'youtube_channel') {
      await dbService.updateYouTubeChannelInfo(pData);
    }

    // Capture version history
    const versionConfig = await dbService.getApprovalConfig();
    if (versionConfig.enable_version_history) {
      const versions = await dbService.getVersions(draft.module, draft.item_id);
      const nextVer = versions.length + 1;
      
      const newVersion: ContentVersion = {
        id: 'ver_' + Math.random().toString(36).substring(2, 9),
        module: draft.module,
        item_id: draft.item_id,
        version_number: nextVer,
        previous_data: draft.current_data,
        new_data: draft.proposed_data,
        changed_by_id: draft.requested_by_id,
        changed_by_name: draft.requested_by_name,
        approved_by_id: author.id,
        approved_by_name: author.name,
        published_by_id: author.id,
        published_by_name: author.name,
        created_at: new Date().toISOString(),
        reason: draft.comments || 'Approved published update'
      };

      await dbService.createVersion(newVersion);
    }
  },

  // Version History
  getVersions: async (module?: ApprovalModule, itemId?: string): Promise<ContentVersion[]> => {
    if (supabase) {
      try {
        let query = supabase.from('content_versions').select('*');
        if (module) query = query.eq('module', module);
        if (itemId) query = query.eq('item_id', itemId);
        const { data, error } = await query.order('version_number', { ascending: false });
        if (!error && data) {
          return data as ContentVersion[];
        }
      } catch (e) {
        console.warn('Failed querying versions from Supabase');
      }
    }

    let localVers = getLocal<ContentVersion[]>('rxmed_versions', []);
    if (module) {
      localVers = localVers.filter(v => v.module === module);
    }
    if (itemId) {
      localVers = localVers.filter(v => v.item_id === itemId);
    }
    return localVers.sort((a, b) => b.version_number - a.version_number);
  },

  createVersion: async (version: ContentVersion): Promise<ContentVersion> => {
    const list = getLocal<ContentVersion[]>('rxmed_versions', []);
    list.unshift(version);
    setLocal('rxmed_versions', list);

    if (supabase) {
      try {
        await supabase.from('content_versions').insert(version);
      } catch (e) {
        console.warn('Supabase version insert failed');
      }
    }

    return version;
  },

  restoreVersion: async (versionId: string, actionUser: { id: string; name: string }): Promise<boolean> => {
    let ver: ContentVersion | undefined;
    if (supabase) {
      try {
        const { data, error } = await supabase.from('content_versions').select('*').eq('id', versionId).single();
        if (!error && data) {
          ver = data as ContentVersion;
        }
      } catch (e) {
        console.warn('Failed to fetch version from Supabase', e);
      }
    }
    if (!ver) {
      const list = getLocal<ContentVersion[]>('rxmed_versions', []);
      ver = list.find(v => v.id === versionId);
    }
    if (!ver) return false;

    // Apply the historical version data back to the live settings/plans/pdfs!
    const draftTitle = `Rollback module ${ver.module.replace('_', ' ')} to version ${ver.version_number}`;
    
    // Create draft representing the rollback, or rollback immediately since a super_admin is performing it
    const rollbackDraft: ContentDraft = {
      id: 'draft_rollback_' + Math.random().toString(36).substring(2, 9),
      module: ver.module,
      item_id: ver.item_id,
      title: draftTitle,
      requested_by_id: actionUser.id,
      requested_by_name: actionUser.name,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      status: 'published',
      current_data: ver.previous_data,
      proposed_data: ver.new_data, // Restore to the state of this version
      priority: 'high',
      comments: `Restored back to Version ${ver.version_number} by ${actionUser.name}`
    };

    // Apply changes
    await dbService.publishDraftContent(rollbackDraft, actionUser);

    // Save draft representation
    const drafts = await dbService.getDrafts();
    drafts.unshift(rollbackDraft);
    setLocal('rxmed_drafts', drafts);

    if (supabase) {
      try {
        await supabase.from('content_drafts').insert(rollbackDraft);
      } catch (e) {
        console.warn('Failed saving rollback draft in Supabase', e);
      }
    }

    await dbService.logActivity('Restored Previous Version', 'Approval Workflow', ver.previous_data, ver.new_data);
    return true;
  },

  // Comments System
  getComments: async (draftId: string): Promise<ApprovalComment[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('approval_comments').select('*').eq('draft_id', draftId).order('created_at', { ascending: true });
        if (!error && data) {
          return data as ApprovalComment[];
        }
      } catch (e) {
        console.warn('Failed querying comments from Supabase');
      }
    }
    const list = getLocal<ApprovalComment[]>('rxmed_comments', []);
    return list.filter(c => c.draft_id === draftId).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  },

  createComment: async (comment: Omit<ApprovalComment, 'id' | 'created_at'>): Promise<ApprovalComment> => {
    const list = getLocal<ApprovalComment[]>('rxmed_comments', []);
    const newId = 'comment_' + Math.random().toString(36).substring(2, 9);
    const newComment: ApprovalComment = {
      ...comment,
      id: newId,
      created_at: new Date().toISOString()
    };
    list.push(newComment);
    setLocal('rxmed_comments', list);

    if (supabase) {
      try {
        await supabase.from('approval_comments').insert(newComment);
      } catch (e) {
        console.warn('Supabase comment insert failed');
      }
    }

    return newComment;
  },

  // Notification Logs
  getNotifications: async (userId: string): Promise<NotificationLog[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('notification_logs')
          .select('*')
          .or(`recipient_id.eq.${userId},recipient_id.eq.all_super_admins`)
          .order('created_at', { ascending: false });
        if (!error && data) {
          return data as NotificationLog[];
        }
      } catch (e) {
        console.warn('Failed querying notification logs from Supabase');
      }
    }
    const list = getLocal<NotificationLog[]>('rxmed_notifications', []);
    return list.filter(n => n.recipient_id === userId || n.recipient_id === 'all_super_admins').sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  createNotification: async (notif: Omit<NotificationLog, 'id' | 'created_at'>): Promise<NotificationLog> => {
    const list = getLocal<NotificationLog[]>('rxmed_notifications', []);
    const newId = 'notif_' + Math.random().toString(36).substring(2, 9);
    const newNotif: NotificationLog = {
      ...notif,
      id: newId,
      created_at: new Date().toISOString()
    };
    list.unshift(newNotif);
    setLocal('rxmed_notifications', list);

    if (supabase) {
      try {
        await supabase.from('notification_logs').insert(newNotif);
      } catch (e) {
        console.warn('Supabase notification log insert failed');
      }
    }

    return newNotif;
  },

  markNotificationRead: async (id: string): Promise<boolean> => {
    const list = getLocal<NotificationLog[]>('rxmed_notifications', []);
    const idx = list.findIndex(n => n.id === id);
    if (idx !== -1) {
      list[idx].status = 'read';
      setLocal('rxmed_notifications', list);

      if (supabase) {
        try {
          await supabase.from('notification_logs').update({ status: 'read' }).eq('id', id);
        } catch (e) {
          console.warn('Supabase notification status update failed');
        }
      }
      return true;
    }
    return false;
  },

  proposeOrApplyUpdate: async (
    moduleKey: ApprovalModule,
    title: string,
    currentData: any,
    proposedData: any,
    user: { id: string; name: string; role: string },
    applyCallback: () => Promise<any>
  ): Promise<{ status: 'published' | 'pending_approval'; data: any }> => {
    // 1. Check if user is super admin
    if (user.role === 'super_admin') {
      const liveData = await applyCallback();
      const config = await dbService.getApprovalConfig();
      if (config.enable_version_history) {
        await dbService.createVersion({
          id: 'ver_' + Math.random().toString(36).substring(2, 9),
          module: moduleKey,
          version_number: Math.floor(Math.random() * 1000) + 1,
          previous_data: currentData,
          new_data: proposedData,
          changed_by_id: user.id,
          changed_by_name: user.name,
          approved_by_id: user.id,
          approved_by_name: user.name,
          published_by_id: user.id,
          published_by_name: user.name,
          created_at: new Date().toISOString(),
          reason: title
        });
      }
      return { status: 'published', data: liveData };
    }

    // 2. Load configurations
    const config = await dbService.getApprovalConfig();
    const isApprovalRequired = config.require_approval_all || config.module_approvals[moduleKey];

    // 3. Apply immediately if bypass allowed or approval not required
    if (!isApprovalRequired || (config.auto_publish_trusted && user.role === 'admin')) {
      const liveData = await applyCallback();
      return { status: 'published', data: liveData };
    }

    // 4. Otherwise, save as pending draft!
    const draft = await dbService.createDraft({
      module: moduleKey,
      item_id: currentData?.id || proposedData?.id,
      title: title,
      status: 'pending_review',
      priority: 'medium',
      requested_by_id: user.id,
      requested_by_name: user.name,
      current_data: currentData,
      proposed_data: proposedData
    });

    return { status: 'pending_approval', data: draft };
  },

  // ==========================================
  // GRANULAR ROLE & ACCESS MANAGEMENT SERVICES
  // ==========================================

  getCustomRoles: async (): Promise<any[]> => {
    const defaultRoles = [
      {
        id: 'role_super_admin',
        name: 'Super Admin',
        description: 'Absolute control over all resources and configuration tables.',
        is_system: true,
        permissions: dbService.getDefaultPermissions('super_admin'),
        created_at: '2026-01-01T00:00:00.000Z'
      },
      {
        id: 'role_admin',
        name: 'Admin',
        description: 'Full content management but restricted system settings.',
        is_system: true,
        permissions: dbService.getDefaultPermissions('admin'),
        created_at: '2026-01-01T00:00:00.000Z'
      },
      {
        id: 'role_sub_admin',
        name: 'Sub Admin',
        description: 'Read-only viewer with moderate booking inquiry resolution permissions.',
        is_system: true,
        permissions: dbService.getDefaultPermissions('sub_admin'),
        created_at: '2026-01-01T00:00:00.000Z'
      }
    ];

    const localRoles = getLocal<any[]>('rxmed_custom_roles', []);
    if (localRoles.length === 0) {
      setLocal('rxmed_custom_roles', defaultRoles);
      return defaultRoles;
    }
    return localRoles;
  },

  createCustomRole: async (role: Omit<any, 'id' | 'created_at'>): Promise<any> => {
    const roles = await dbService.getCustomRoles();
    const newRole = {
      ...role,
      id: 'role_custom_' + Math.random().toString(36).substring(2, 9),
      is_system: false,
      created_at: new Date().toISOString()
    };
    roles.push(newRole);
    setLocal('rxmed_custom_roles', roles);
    await dbService.logActivity('Create Custom Role', 'Role Management', null, newRole);
    return newRole;
  },

  updateCustomRole: async (id: string, updates: Partial<any>): Promise<any | undefined> => {
    const roles = await dbService.getCustomRoles();
    const idx = roles.findIndex(r => r.id === id);
    if (idx !== -1) {
      if (roles[idx].is_system) {
        throw new Error('System defined roles are protected and cannot be modified.');
      }
      const old = { ...roles[idx] };
      roles[idx] = { ...roles[idx], ...updates };
      setLocal('rxmed_custom_roles', roles);
      await dbService.logActivity('Update Custom Role', 'Role Management', old, roles[idx]);
      return roles[idx];
    }
    return undefined;
  },

  deleteCustomRole: async (id: string): Promise<boolean> => {
    const roles = await dbService.getCustomRoles();
    const role = roles.find(r => r.id === id);
    if (!role) return false;
    if (role.is_system) {
      throw new Error('System defined roles cannot be deleted.');
    }
    const filtered = roles.filter(r => r.id !== id);
    setLocal('rxmed_custom_roles', filtered);
    await dbService.logActivity('Delete Custom Role', 'Role Management', role, null);
    return true;
  },

  getPermissionTemplates: async (): Promise<any[]> => {
    const defaultTemplates = [
      {
        id: 'tpl_read_only',
        name: 'Read Only',
        description: 'Read and view permissions only across all modules.',
        permissions: {
          dashboard: { view_dashboard: true },
          website_management: { view_website: true },
          free_pdfs: { view: true },
          paid_pdfs: { view: true },
          pdf_bundles: { view: true },
          youtube_management: { view_videos: true },
          counselling_plans: { view: true },
          booking_requests: { view: true },
          message_enquiries: { view: true },
          reports: { view: true },
          website_settings: { view: true },
          social_media: { view: true }
        }
      },
      {
        id: 'tpl_content_editor',
        name: 'Content Editor',
        description: 'Can edit content, upload PDFs, but cannot delete or publish.',
        permissions: {
          dashboard: { view_dashboard: true },
          website_management: { view_website: true, edit_website: true, manage_homepage: true, manage_hero_banner: true, manage_about: true },
          free_pdfs: { view: true, upload: true, edit: true },
          paid_pdfs: { view: true, upload: true, edit: true },
          pdf_bundles: { view: true, create: true, edit: true },
          youtube_management: { view_videos: true, add_videos: true, edit_videos: true },
          counselling_plans: { view: true, add: true, edit: true },
          booking_requests: { view: true, update_status: true },
          message_enquiries: { view: true, reply: true },
          website_settings: { view: true, edit: true }
        }
      },
      {
        id: 'tpl_content_manager',
        name: 'Content Manager',
        description: 'Full management of PDFs, plans, and YouTube content with deletion.',
        permissions: {
          dashboard: { view_dashboard: true },
          website_management: { view_website: true, edit_website: true, manage_homepage: true, manage_hero_banner: true, manage_footer: true, manage_about: true, manage_contact: true, manage_quick_links: true, manage_branding: true },
          free_pdfs: { view: true, upload: true, edit: true, delete: true },
          paid_pdfs: { view: true, upload: true, edit: true, delete: true },
          pdf_bundles: { view: true, create: true, edit: true, delete: true },
          youtube_management: { view_videos: true, add_videos: true, edit_videos: true, delete_videos: true, change_channel_info: true, manage_playlist: true },
          counselling_plans: { view: true, add: true, edit: true, delete: true },
          booking_requests: { view: true, update_status: true, export: true },
          message_enquiries: { view: true, reply: true, close: true },
          reports: { view: true, export_csv: true, export_excel: true },
          website_settings: { view: true, edit: true }
        }
      },
      {
        id: 'tpl_publisher',
        name: 'Publisher',
        description: 'Can publish website assets, approve drafts, and deploy updates live.',
        permissions: {
          dashboard: { view_dashboard: true },
          website_management: { view_website: true, edit_website: true, publish_website: true },
          free_pdfs: { view: true, publish: true },
          paid_pdfs: { view: true, publish: true },
          pdf_bundles: { view: true, publish: true },
          youtube_management: { view_videos: true, publish_videos: true },
          counselling_plans: { view: true, publish: true },
          approval_workflow: { view_requests: true, approve_requests: true, publish_requests: true },
          website_settings: { view: true, publish: true }
        }
      },
      {
        id: 'tpl_moderator',
        name: 'Moderator',
        description: 'Manages student bookings, inquiries, close flags, and logs.',
        permissions: {
          dashboard: { view_dashboard: true },
          booking_requests: { view: true, update_status: true, export: true },
          message_enquiries: { view: true, reply: true, close: true },
          reports: { view: true, print: true }
        }
      }
    ];

    const localTemplates = getLocal<any[]>('rxmed_permission_templates', []);
    return [...defaultTemplates, ...localTemplates];
  },

  createPermissionTemplate: async (tpl: Omit<any, 'id'>): Promise<any> => {
    const list = getLocal<any[]>('rxmed_permission_templates', []);
    const newTpl = {
      ...tpl,
      id: 'tpl_custom_' + Math.random().toString(36).substring(2, 9)
    };
    list.push(newTpl);
    setLocal('rxmed_permission_templates', list);
    await dbService.logActivity('Create Permission Template', 'Role Management', null, newTpl);
    return newTpl;
  },

  deletePermissionTemplate: async (id: string): Promise<boolean> => {
    if (id.startsWith('tpl_read_') || id.startsWith('tpl_content_') || id.startsWith('tpl_publisher') || id.startsWith('tpl_moderator')) {
      throw new Error('System defined templates cannot be deleted.');
    }
    const list = getLocal<any[]>('rxmed_permission_templates', []);
    const tpl = list.find(t => t.id === id);
    if (!tpl) return false;
    const filtered = list.filter(t => t.id !== id);
    setLocal('rxmed_permission_templates', filtered);
    await dbService.logActivity('Delete Permission Template', 'Role Management', tpl, null);
    return true;
  },

  getTemporaryPermissions: async (): Promise<TemporaryPermission[]> => {
    const list = getLocal<TemporaryPermission[]>('rxmed_temporary_permissions', []);
    const now = new Date();
    let expiredDetected = false;

    // Check if any has expired
    const active = list.filter(tp => {
      const isExpired = new Date(tp.expires_at) <= now;
      if (isExpired) {
        expiredDetected = true;
        // Revert permission on user
        dbService.revertExpiredTemporaryPermission(tp).catch(console.warn);
      }
      return !isExpired;
    });

    if (expiredDetected) {
      setLocal('rxmed_temporary_permissions', active);
    }
    return active;
  },

  revertExpiredTemporaryPermission: async (tp: TemporaryPermission) => {
    const list = await dbService.getAdminPermissionsList();
    const idx = list.findIndex(p => p.id === tp.user_id);
    if (idx !== -1) {
      const perms = { ...list[idx].permissions };
      if ((perms as any)[tp.module]) {
        (perms as any)[tp.module][tp.action] = false;
        await dbService.updateAdminPermissions(tp.user_id, perms);

        // Add to detailed audit logs
        await dbService.createDetailedAuditLog({
          actor_id: 'system',
          actor_name: 'SYSTEM PROCESS',
          action_type: 'temporary_expired',
          target_user_id: tp.user_id,
          target_user_name: list[idx].name,
          module: tp.module,
          permission: tp.action,
          old_value: true,
          new_value: false,
          ip_address: '127.0.0.1'
        });
      }
    }
  },

  grantTemporaryPermission: async (perm: Omit<TemporaryPermission, 'id' | 'created_at'>): Promise<TemporaryPermission> => {
    const list = getLocal<TemporaryPermission[]>('rxmed_temporary_permissions', []);
    const newId = 'tp_' + Math.random().toString(36).substring(2, 9);
    const newTp: TemporaryPermission = {
      ...perm,
      id: newId,
      created_at: new Date().toISOString()
    };
    list.push(newTp);
    setLocal('rxmed_temporary_permissions', list);

    // Apply permission immediately
    const userPerms = await dbService.getAdminPermissions(perm.user_id);
    if (userPerms) {
      const current = { ...userPerms.permissions };
      if (!(current as any)[perm.module]) {
        (current as any)[perm.module] = {};
      }
      (current as any)[perm.module][perm.action] = true;
      await dbService.updateAdminPermissions(perm.user_id, current);
    }

    // Write to granular audit log
    await dbService.createDetailedAuditLog({
      actor_id: perm.granted_by,
      actor_name: perm.granted_by_name,
      action_type: 'temporary_granted',
      target_user_id: perm.user_id,
      target_user_name: userPerms?.name || 'Admin',
      module: perm.module,
      permission: perm.action,
      old_value: false,
      new_value: true,
      ip_address: '127.0.0.1'
    });

    return newTp;
  },

  getDetailedAuditLogs: async (): Promise<DetailedAuditLog[]> => {
    return getLocal<DetailedAuditLog[]>('rxmed_detailed_audit_logs', []);
  },

  createDetailedAuditLog: async (log: Omit<DetailedAuditLog, 'id' | 'timestamp'>): Promise<DetailedAuditLog> => {
    const list = getLocal<DetailedAuditLog[]>('rxmed_detailed_audit_logs', []);
    const newLog: DetailedAuditLog = {
      ...log,
      id: 'dal_' + Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString()
    };
    list.unshift(newLog); // Prepend to show latest first
    setLocal('rxmed_detailed_audit_logs', list);

    // Also write to standard logs so they are combined
    await dbService.logActivity(
      `Permission Alteration [${log.action_type}]: ${log.module} (${log.permission})`,
      'Security',
      log.old_value,
      log.new_value
    );

    return newLog;
  },

  // About Page Settings
  getAboutPage: async (): Promise<AboutPageSettings> => {
    let rawSettings: AboutPageSettings;
    if (supabase) {
      try {
        const { data, error } = await supabase.from('about_page').select('*').limit(1).single();
        if (!error && data) {
          rawSettings = data as AboutPageSettings;
          return { ...DEFAULT_ABOUT_PAGE, ...rawSettings };
        }
      } catch (e) {
        console.warn('Failed fetching about_page, using local');
      }
    }
    rawSettings = getLocal<AboutPageSettings>('rxmed_about_page', DEFAULT_ABOUT_PAGE);
    return { ...DEFAULT_ABOUT_PAGE, ...rawSettings };
  },

  updateAboutPage: async (settings: Partial<AboutPageSettings>): Promise<AboutPageSettings> => {
    const current = await dbService.getAboutPage();
    const updated = { ...current, ...settings };
    setLocal('rxmed_about_page', updated);

    if (supabase) {
      try {
        await supabase.from('about_page').upsert({ id: 'about_settings_single', ...updated });
      } catch (e) {
        console.warn('Failed upserting about_page in Supabase');
      }
    }

    await dbService.logActivity('Update About Page Settings', 'Website Management', current, updated);
    return updated;
  },

  // Why Choose Cards
  getWhyChooseCards: async (): Promise<WhyChooseCard[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('why_choose_cards').select('*').order('display_order', { ascending: true });
        if (!error && data && data.length > 0) return data as WhyChooseCard[];
      } catch (e) {
        console.warn('Failed fetching why_choose_cards');
      }
    }
    return getLocal<WhyChooseCard[]>('rxmed_why_choose_cards', DEFAULT_WHY_CHOOSE_CARDS).sort((a, b) => a.display_order - b.display_order);
  },

  updateWhyChooseCards: async (cards: WhyChooseCard[]): Promise<WhyChooseCard[]> => {
    setLocal('rxmed_why_choose_cards', cards);
    if (supabase) {
      try {
        // Bulk upsert/delete mapping is tricky, clear and re-insert is standard or upsert all
        await supabase.from('why_choose_cards').delete().neq('id', 'placeholder');
        if (cards.length > 0) {
          await supabase.from('why_choose_cards').insert(cards);
        }
      } catch (e) {
        console.warn('Failed saving why_choose_cards in Supabase');
      }
    }
    await dbService.logActivity('Update Why Choose Cards', 'Website Management', null, cards);
    return cards;
  },

  // Student Benefits
  getStudentBenefits: async (): Promise<StudentBenefitCard[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('student_benefits').select('*').order('display_order', { ascending: true });
        if (!error && data && data.length > 0) return data as StudentBenefitCard[];
      } catch (e) {
        console.warn('Failed fetching student_benefits');
      }
    }
    return getLocal<StudentBenefitCard[]>('rxmed_student_benefits', DEFAULT_STUDENT_BENEFITS).sort((a, b) => a.display_order - b.display_order);
  },

  updateStudentBenefits: async (benefits: StudentBenefitCard[]): Promise<StudentBenefitCard[]> => {
    setLocal('rxmed_student_benefits', benefits);
    if (supabase) {
      try {
        await supabase.from('student_benefits').delete().neq('id', 'placeholder');
        if (benefits.length > 0) {
          await supabase.from('student_benefits').insert(benefits);
        }
      } catch (e) {
        console.warn('Failed saving student_benefits in Supabase');
      }
    }
    await dbService.logActivity('Update Student Benefits', 'Website Management', null, benefits);
    return benefits;
  },

  // Contact Page Settings
  getContactPage: async (): Promise<ContactPageSettings> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('contact_page').select('*').limit(1).single();
        if (!error && data) return data as ContactPageSettings;
      } catch (e) {
        console.warn('Failed fetching contact_page');
      }
    }
    return getLocal<ContactPageSettings>('rxmed_contact_page', DEFAULT_CONTACT_PAGE);
  },

  updateContactPage: async (settings: Partial<ContactPageSettings>): Promise<ContactPageSettings> => {
    const current = await dbService.getContactPage();
    const updated = { ...current, ...settings };
    setLocal('rxmed_contact_page', updated);

    if (supabase) {
      try {
        await supabase.from('contact_page').upsert({ id: 'contact_settings_single', ...updated });
      } catch (e) {
        console.warn('Failed upserting contact_page in Supabase');
      }
    }

    await dbService.logActivity('Update Contact Page Settings', 'Website Management', current, updated);
    return updated;
  },

  // Contact Cards
  getContactCards: async (): Promise<ContactCard[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('contact_cards').select('*').order('display_order', { ascending: true });
        if (!error && data && data.length > 0) return data as ContactCard[];
      } catch (e) {
        console.warn('Failed fetching contact_cards');
      }
    }
    return getLocal<ContactCard[]>('rxmed_contact_cards', DEFAULT_CONTACT_CARDS).sort((a, b) => a.display_order - b.display_order);
  },

  updateContactCards: async (cards: ContactCard[]): Promise<ContactCard[]> => {
    setLocal('rxmed_contact_cards', cards);
    if (supabase) {
      try {
        await supabase.from('contact_cards').delete().neq('id', 'placeholder');
        if (cards.length > 0) {
          await supabase.from('contact_cards').insert(cards);
        }
      } catch (e) {
        console.warn('Failed saving contact_cards in Supabase');
      }
    }
    await dbService.logActivity('Update Contact Cards', 'Website Management', null, cards);
    return cards;
  },

  // Contact Form Settings
  getContactFormSettings: async (): Promise<ContactFormSettings> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('contact_form_settings').select('*').limit(1).single();
        if (!error && data) return data as ContactFormSettings;
      } catch (e) {
        console.warn('Failed fetching contact_form_settings');
      }
    }
    return getLocal<ContactFormSettings>('rxmed_contact_form_settings', DEFAULT_CONTACT_FORM);
  },

  updateContactFormSettings: async (settings: Partial<ContactFormSettings>): Promise<ContactFormSettings> => {
    const current = await dbService.getContactFormSettings();
    const updated = { ...current, ...settings };
    setLocal('rxmed_contact_form_settings', updated);

    if (supabase) {
      try {
        await supabase.from('contact_form_settings').upsert({ id: 'contact_form_single', ...updated });
      } catch (e) {
        console.warn('Failed saving contact_form_settings in Supabase');
      }
    }

    await dbService.logActivity('Update Contact Form Settings', 'Website Management', current, updated);
    return updated;
  },

  // Header Settings
  getHeaderSettings: async (): Promise<HeaderSettings> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('header_settings').select('*').limit(1).single();
        if (!error && data) return data as HeaderSettings;
      } catch (e) {
        console.warn('Failed fetching header_settings');
      }
    }
    return getLocal<HeaderSettings>('rxmed_header_settings', DEFAULT_HEADER_SETTINGS);
  },

  updateHeaderSettings: async (settings: Partial<HeaderSettings>): Promise<HeaderSettings> => {
    const current = await dbService.getHeaderSettings();
    const updated = { ...current, ...settings };
    setLocal('rxmed_header_settings', updated);

    if (supabase) {
      try {
        await supabase.from('header_settings').upsert({ id: 'header_settings_single', ...updated });
      } catch (e) {
        console.warn('Failed upserting header_settings in Supabase');
      }
    }

    await dbService.logActivity('Update Header Settings', 'Website Management', current, updated);
    return updated;
  },

  // Navigation Menu
  getNavigationMenu: async (): Promise<NavigationMenuItem[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('navigation_menu').select('*').order('display_order', { ascending: true });
        if (!error && data && data.length > 0) return data as NavigationMenuItem[];
      } catch (e) {
        console.warn('Failed fetching navigation_menu');
      }
    }
    const list = getLocal<NavigationMenuItem[]>('rxmed_navigation_menu', DEFAULT_NAVIGATION_MENU);
    let updated = false;
    const mapped = list.map(item => {
      if (item.path === '/#youtube') {
        updated = true;
        return { ...item, path: '/videos' };
      }
      return item;
    });
    if (updated) {
      setLocal('rxmed_navigation_menu', mapped);
    }
    return mapped.sort((a, b) => a.display_order - b.display_order);
  },

  updateNavigationMenu: async (menu: NavigationMenuItem[]): Promise<NavigationMenuItem[]> => {
    setLocal('rxmed_navigation_menu', menu);
    if (supabase) {
      try {
        await supabase.from('navigation_menu').delete().neq('id', 'placeholder');
        if (menu.length > 0) {
          await supabase.from('navigation_menu').insert(menu);
        }
      } catch (e) {
        console.warn('Failed saving navigation_menu in Supabase');
      }
    }
    await dbService.logActivity('Update Navigation Menu', 'Website Management', null, menu);
    return menu;
  },

  // Announcement Settings (Extended Announcement)
  getAnnouncementSettings: async (): Promise<AnnouncementSettings> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('announcement_settings').select('*').limit(1).single();
        if (!error && data) return data as AnnouncementSettings;
      } catch (e) {
        console.warn('Failed fetching announcement_settings');
      }
    }
    return getLocal<AnnouncementSettings>('rxmed_announcement_settings', DEFAULT_ANNOUNCEMENT_SETTINGS);
  },

  updateAnnouncementSettings: async (settings: Partial<AnnouncementSettings>): Promise<AnnouncementSettings> => {
    const current = await dbService.getAnnouncementSettings();
    const updated = { ...current, ...settings };
    setLocal('rxmed_announcement_settings', updated);

    if (supabase) {
      try {
        await supabase.from('announcement_settings').upsert({ id: 'announcement_settings_single', ...updated });
      } catch (e) {
        console.warn('Failed saving announcement_settings in Supabase');
      }
    }

    await dbService.logActivity('Update Announcement Bar Settings', 'Website Management', current, updated);
    return updated;
  },

  // ==========================================
  // FOOTER MANAGEMENT MODULE METHODS
  // ==========================================

  getFooterCompany: async (): Promise<FooterCompany> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('footer_company').select('*').limit(1).single();
        if (!error && data) return data as FooterCompany;
      } catch (e) {
        console.warn('Failed fetching footer_company, using local');
      }
    }
    return getLocal<FooterCompany>('rxmed_footer_company', DEFAULT_FOOTER_COMPANY);
  },

  updateFooterCompany: async (settings: Partial<FooterCompany>): Promise<FooterCompany> => {
    const current = await dbService.getFooterCompany();
    const updated = { ...current, ...settings };
    setLocal('rxmed_footer_company', updated);

    if (supabase) {
      try {
        await supabase.from('footer_company').upsert({ id: 'single', ...updated });
      } catch (e) {
        console.warn('Failed saving footer_company in Supabase');
      }
    }
    await dbService.logActivity('Update Footer Company Settings', 'Website Management', current, updated);
    return updated;
  },

  getFooterCTA: async (): Promise<FooterCTA> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('footer_cta').select('*').limit(1).single();
        if (!error && data) return data as FooterCTA;
      } catch (e) {
        console.warn('Failed fetching footer_cta, using local');
      }
    }
    return getLocal<FooterCTA>('rxmed_footer_cta', DEFAULT_FOOTER_CTA);
  },

  updateFooterCTA: async (settings: Partial<FooterCTA>): Promise<FooterCTA> => {
    const current = await dbService.getFooterCTA();
    const updated = { ...current, ...settings };
    setLocal('rxmed_footer_cta', updated);

    if (supabase) {
      try {
        await supabase.from('footer_cta').upsert({ id: 'single', ...updated });
      } catch (e) {
        console.warn('Failed saving footer_cta in Supabase');
      }
    }
    await dbService.logActivity('Update Footer CTA Settings', 'Website Management', current, updated);
    return updated;
  },

  getFooterLinks: async (): Promise<FooterLink[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('footer_links').select('*').order('display_order', { ascending: true });
        if (!error && data && data.length > 0) return data as FooterLink[];
      } catch (e) {
        console.warn('Failed fetching footer_links, using local');
      }
    }
    return getLocal<FooterLink[]>('rxmed_footer_links', DEFAULT_FOOTER_LINKS).sort((a, b) => a.display_order - b.display_order);
  },

  updateFooterLinks: async (links: FooterLink[]): Promise<FooterLink[]> => {
    setLocal('rxmed_footer_links', links);
    if (supabase) {
      try {
        await supabase.from('footer_links').delete().neq('id', 'placeholder');
        if (links.length > 0) {
          await supabase.from('footer_links').insert(links);
        }
      } catch (e) {
        console.warn('Failed saving footer_links in Supabase');
      }
    }
    await dbService.logActivity('Update Footer Links', 'Website Management', null, links);
    return links;
  },

  getFooterPolicyLinks: async (): Promise<FooterPolicyLink[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('footer_policy_links').select('*').order('display_order', { ascending: true });
        if (!error && data && data.length > 0) return data as FooterPolicyLink[];
      } catch (e) {
        console.warn('Failed fetching footer_policy_links, using local');
      }
    }
    return getLocal<FooterPolicyLink[]>('rxmed_footer_policy_links', DEFAULT_FOOTER_POLICY_LINKS).sort((a, b) => a.display_order - b.display_order);
  },

  updateFooterPolicyLinks: async (links: FooterPolicyLink[]): Promise<FooterPolicyLink[]> => {
    setLocal('rxmed_footer_policy_links', links);
    if (supabase) {
      try {
        await supabase.from('footer_policy_links').delete().neq('id', 'placeholder');
        if (links.length > 0) {
          await supabase.from('footer_policy_links').insert(links);
        }
      } catch (e) {
        console.warn('Failed saving footer_policy_links in Supabase');
      }
    }
    await dbService.logActivity('Update Footer Policy Links', 'Website Management', null, links);
    return links;
  },

  getFooterSupport: async (): Promise<FooterSupport> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('footer_support').select('*').limit(1).single();
        if (!error && data) return data as FooterSupport;
      } catch (e) {
        console.warn('Failed fetching footer_support, using local');
      }
    }
    return getLocal<FooterSupport>('rxmed_footer_support', DEFAULT_FOOTER_SUPPORT);
  },

  updateFooterSupport: async (settings: Partial<FooterSupport>): Promise<FooterSupport> => {
    const current = await dbService.getFooterSupport();
    const updated = { ...current, ...settings };
    setLocal('rxmed_footer_support', updated);

    if (supabase) {
      try {
        await supabase.from('footer_support').upsert({ id: 'single', ...updated });
      } catch (e) {
        console.warn('Failed saving footer_support in Supabase');
      }
    }
    await dbService.logActivity('Update Footer Support Settings', 'Website Management', current, updated);
    return updated;
  },

  getFooterSocialLinks: async (): Promise<FooterSocialLink[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('footer_social_links').select('*').order('display_order', { ascending: true });
        if (!error && data && data.length > 0) return data as FooterSocialLink[];
      } catch (e) {
        console.warn('Failed fetching footer_social_links, using local');
      }
    }
    return getLocal<FooterSocialLink[]>('rxmed_footer_social_links', DEFAULT_FOOTER_SOCIAL_LINKS).sort((a, b) => a.display_order - b.display_order);
  },

  updateFooterSocialLinks: async (links: FooterSocialLink[]): Promise<FooterSocialLink[]> => {
    setLocal('rxmed_footer_social_links', links);
    if (supabase) {
      try {
        await supabase.from('footer_social_links').delete().neq('id', 'placeholder');
        if (links.length > 0) {
          await supabase.from('footer_social_links').insert(links);
        }
      } catch (e) {
        console.warn('Failed saving footer_social_links in Supabase');
      }
    }
    await dbService.logActivity('Update Footer Social Links', 'Website Management', null, links);
    return links;
  },

  getFooterBottomTags: async (): Promise<FooterBottomTag[]> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('footer_bottom_tags').select('*').order('display_order', { ascending: true });
        if (!error && data && data.length > 0) return data as FooterBottomTag[];
      } catch (e) {
        console.warn('Failed fetching footer_bottom_tags, using local');
      }
    }
    return getLocal<FooterBottomTag[]>('rxmed_footer_bottom_tags', DEFAULT_FOOTER_BOTTOM_TAGS).sort((a, b) => a.display_order - b.display_order);
  },

  updateFooterBottomTags: async (tags: FooterBottomTag[]): Promise<FooterBottomTag[]> => {
    setLocal('rxmed_footer_bottom_tags', tags);
    if (supabase) {
      try {
        await supabase.from('footer_bottom_tags').delete().neq('id', 'placeholder');
        if (tags.length > 0) {
          await supabase.from('footer_bottom_tags').insert(tags);
        }
      } catch (e) {
        console.warn('Failed saving footer_bottom_tags in Supabase');
      }
    }
    await dbService.logActivity('Update Footer Bottom Tags', 'Website Management', null, tags);
    return tags;
  },

  getFooterDesignSettings: async (): Promise<FooterDesignSettings> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('footer_settings').select('*').limit(1).single();
        if (!error && data) {
          // extract only design fields
          const design: FooterDesignSettings = {
            id: 'single',
            color_bg: data.color_bg || DEFAULT_FOOTER_DESIGN.color_bg,
            color_headings: data.color_headings || DEFAULT_FOOTER_DESIGN.color_headings,
            color_description: data.color_description || DEFAULT_FOOTER_DESIGN.color_description,
            color_links: data.color_links || DEFAULT_FOOTER_DESIGN.color_links,
            color_hover: data.color_hover || DEFAULT_FOOTER_DESIGN.color_hover,
            color_divider: data.color_divider || DEFAULT_FOOTER_DESIGN.color_divider,
            color_borders: data.color_borders || DEFAULT_FOOTER_DESIGN.color_borders,
            font_heading_size: data.font_heading_size || DEFAULT_FOOTER_DESIGN.font_heading_size,
            font_text_size: data.font_text_size || DEFAULT_FOOTER_DESIGN.font_text_size,
            font_weight: data.font_weight || DEFAULT_FOOTER_DESIGN.font_weight,
            letter_spacing: data.letter_spacing || DEFAULT_FOOTER_DESIGN.letter_spacing,
            line_height: data.line_height || DEFAULT_FOOTER_DESIGN.line_height,
            spacing_top_padding: data.spacing_top_padding || DEFAULT_FOOTER_DESIGN.spacing_top_padding,
            spacing_bottom_padding: data.spacing_bottom_padding || DEFAULT_FOOTER_DESIGN.spacing_bottom_padding,
            spacing_column_gap: data.spacing_column_gap || DEFAULT_FOOTER_DESIGN.spacing_column_gap,
            spacing_section_gap: data.spacing_section_gap || DEFAULT_FOOTER_DESIGN.spacing_section_gap,
          };
          return design;
        }
      } catch (e) {
        console.warn('Failed fetching footer_settings (design), using local');
      }
    }
    return getLocal<FooterDesignSettings>('rxmed_footer_design', DEFAULT_FOOTER_DESIGN);
  },

  updateFooterDesignSettings: async (settings: Partial<FooterDesignSettings>): Promise<FooterDesignSettings> => {
    const current = await dbService.getFooterDesignSettings();
    const updated = { ...current, ...settings };
    setLocal('rxmed_footer_design', updated);

    if (supabase) {
      try {
        await supabase.from('footer_settings').upsert({ id: 'single', ...updated });
      } catch (e) {
        console.warn('Failed saving footer_settings (design) in Supabase');
      }
    }
    await dbService.logActivity('Update Footer Design Settings', 'Website Management', current, updated);
    return updated;
  },

  getFooterVisibility: async (): Promise<FooterVisibility> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('footer_settings').select('*').limit(1).single();
        if (!error && data) {
          const vis: FooterVisibility = {
            id: 'single',
            enable_cta: data.enable_cta !== undefined ? data.enable_cta : DEFAULT_FOOTER_VISIBILITY.enable_cta,
            enable_company: data.enable_company !== undefined ? data.enable_company : DEFAULT_FOOTER_VISIBILITY.enable_company,
            enable_counselling_hub: data.enable_counselling_hub !== undefined ? data.enable_counselling_hub : DEFAULT_FOOTER_VISIBILITY.enable_counselling_hub,
            enable_policy: data.enable_policy !== undefined ? data.enable_policy : DEFAULT_FOOTER_VISIBILITY.enable_policy,
            enable_support: data.enable_support !== undefined ? data.enable_support : DEFAULT_FOOTER_VISIBILITY.enable_support,
            enable_social: data.enable_social !== undefined ? data.enable_social : DEFAULT_FOOTER_VISIBILITY.enable_social,
            enable_copyright: data.enable_copyright !== undefined ? data.enable_copyright : DEFAULT_FOOTER_VISIBILITY.enable_copyright,
            enable_bottom_tags: data.enable_bottom_tags !== undefined ? data.enable_bottom_tags : DEFAULT_FOOTER_VISIBILITY.enable_bottom_tags,
          };
          return vis;
        }
      } catch (e) {
        console.warn('Failed fetching footer_settings (visibility), using local');
      }
    }
    return getLocal<FooterVisibility>('rxmed_footer_visibility', DEFAULT_FOOTER_VISIBILITY);
  },

  updateFooterVisibility: async (settings: Partial<FooterVisibility>): Promise<FooterVisibility> => {
    const current = await dbService.getFooterVisibility();
    const updated = { ...current, ...settings };
    setLocal('rxmed_footer_visibility', updated);

    if (supabase) {
      try {
        await supabase.from('footer_settings').upsert({ id: 'single', ...updated });
      } catch (e) {
        console.warn('Failed saving footer_settings (visibility) in Supabase');
      }
    }
    await dbService.logActivity('Update Footer Visibility Settings', 'Website Management', current, updated);
    return updated;
  },

  getFooterCopyright: async (): Promise<string> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('footer_settings').select('copyright').limit(1).single();
        if (!error && data && data.copyright) return data.copyright;
      } catch (e) {
        console.warn('Failed fetching footer_settings (copyright), using local');
      }
    }
    return getLocal<string>('rxmed_footer_copyright', '© 2026 RX MED VISION. All Rights Reserved.');
  },

  updateFooterCopyright: async (copyright: string): Promise<string> => {
    const current = await dbService.getFooterCopyright();
    setLocal('rxmed_footer_copyright', copyright);

    if (supabase) {
      try {
        await supabase.from('footer_settings').upsert({ id: 'single', copyright });
      } catch (e) {
        console.warn('Failed saving footer_settings (copyright) in Supabase');
      }
    }
    await dbService.logActivity('Update Footer Copyright', 'Website Management', current, copyright);
    return copyright;
  },

  getFooterAllSettings: async (): Promise<FooterSettings> => {
    const [company, cta, links, policy_links, support, social_links, bottom_tags, design, visibility, copyright] = await Promise.all([
      dbService.getFooterCompany(),
      dbService.getFooterCTA(),
      dbService.getFooterLinks(),
      dbService.getFooterPolicyLinks(),
      dbService.getFooterSupport(),
      dbService.getFooterSocialLinks(),
      dbService.getFooterBottomTags(),
      dbService.getFooterDesignSettings(),
      dbService.getFooterVisibility(),
      dbService.getFooterCopyright()
    ]);
    return {
      company,
      cta,
      links,
      policy_links,
      support,
      social_links,
      bottom_tags,
      design,
      visibility,
      copyright
    };
  },

  updateFooterAllSettings: async (settings: FooterSettings): Promise<FooterSettings> => {
    await Promise.all([
      dbService.updateFooterCompany(settings.company),
      dbService.updateFooterCTA(settings.cta),
      dbService.updateFooterLinks(settings.links),
      dbService.updateFooterPolicyLinks(settings.policy_links),
      dbService.updateFooterSupport(settings.support),
      dbService.updateFooterSocialLinks(settings.social_links),
      dbService.updateFooterBottomTags(settings.bottom_tags),
      dbService.updateFooterDesignSettings(settings.design),
      dbService.updateFooterVisibility(settings.visibility),
      dbService.updateFooterCopyright(settings.copyright)
    ]);
    return settings;
  }
};

// ==========================================
// DEFAULT DATA CONSTANTS FOR CMS FALLBACK
// ==========================================

const DEFAULT_ABOUT_PAGE: AboutPageSettings = {
  hero_title: "Empowering Next-Gen Healthcare Leaders",
  hero_subtitle: "India's Premiere Educational Counsel & Resources Gateway",
  hero_bg_image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200",
  hero_description: "With Sagar Sir's trust, we clear counseling bottlenecks, ensure SC/ST/OBC quota accuracy, and prepare medical aspirants for elite MBBS/BDS/AYUSH colleges.",
  hero_button_text: "View Counseling Plans",
  hero_button_link: "/#plans",
  hero_enabled: true,
  story_title: "Our Story & Trust",
  story_subtitle: "Empowering Students in KCET, COMEDK & NEET",
  story_description: "RX MED VISION is India's premier digital medical counselling consultancy and educational resources platform. Led by Sagar Sir and a core team of top senior medical counsellors, we have helped thousands of students decode KCET, COMEDK, and NEET UG counseling complexities. We believe in providing clear, analytical, and bias-free options so every student gets the absolute best seat for their hard-earned score.",
  story_company_image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=600",
  story_founder_image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=300",
  story_founder_name: "Sagar Sir",
  story_founder_designation: "Founder & Chief Counsel",
  years_active_text: "Started from last 2+ years",
  profiles: [
    {
      id: "prof_sagar",
      name: "Sagar Sir",
      designation: "Founder & Chief Counsel",
      image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=300",
      enabled: true,
      display_order: 1
    },
    {
      id: "prof_akash",
      name: "Akash Goudapatil",
      designation: "Co-Founder & Tech Director",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300",
      enabled: true,
      display_order: 2
    },
    {
      id: "prof_samarth",
      name: "Samarth Dhavaleshwar",
      designation: "Senior Counselling Coordinator",
      image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300",
      enabled: true,
      display_order: 3
    }
  ],
  mission_title: "Our Mission",
  mission_description: "To democratize critical counseling analytical data so that every child, regardless of geographic background, gets exact seat allocation matching their hard-earned rank. We eliminate counseling anxiety.",
  mission_icon: "Target",
  vision_title: "Our Vision",
  vision_description: "To be India's most trustworthy digital gateway for medical science guidance. We strive to provide premium mentorship services to remove informational asymmetry, protecting families from corrupted middle-men.",
  vision_icon: "Eye",
  privacy_policy: "Your privacy is extremely important to us. All students submitting contact messages or counseling booking details are stored securely. We do not sell, rent, or disclose student data to third-party colleges. Student details are exclusively used for custom analysis and booking validation.",
  refund_policy: "Counseling guidance plans (except Diamond Mentorship) are non-refundable once the consultation begins. For digital PDFs, due to the instant downloadable nature of the products, we do not offer refunds once the file is sent. Please review descriptions carefully before booking/buying.",
  terms_conditions: "By utilizing RX MED VISION, you agree to provide authentic rank, exam scores, and category certifications. Custom choice filling sheets are advisory in nature based on historical data. Final allotments are subject to state/national boards algorithms. We do not guarantee admission by corrupt or backdoor methods.",
  cta_heading: "Ready to Secure Your Medical Future?",
  cta_description: "Talk directly with Sagar Sir or our senior coordinators today to analyze your NEET, KCET or COMEDK ranks.",
  cta_enquiry_button_text: "Submit Online Enquiry",
  cta_whatsapp_button_text: "Direct WhatsApp Consult",
  cta_button_colors: "blue",
  cta_bg_image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&q=80&w=1200",
  cta_enabled: true,
  seo: {
    seo_title: "About Us | RX MED VISION - India's Premier Medical Counsel",
    meta_description: "Learn about RX MED VISION, our mission, vision, and how Sagar Sir empowers NEET, KCET, and COMEDK students with transparent medical counseling guidance.",
    keywords: "about rx med vision, sagar sir counseling, neet ug counseling about, medical seats karnataka",
    canonical_url: "https://rxmedvision.com/about",
    og_image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=600"
  }
};

const DEFAULT_WHY_CHOOSE_CARDS: WhyChooseCard[] = [
  {
    id: "wc_1",
    icon: "Award",
    title: "Expert Analysts",
    description: "Our choice lists are designed using mathematical priority matrices based on historic reservation drift.",
    display_order: 1,
    enabled: true
  },
  {
    id: "wc_2",
    icon: "Shield",
    title: "Zero Backdoor Assurances",
    description: "We pride ourselves on absolute legal transparency. We do not participate in fake direct allotment programs.",
    display_order: 2,
    enabled: true
  },
  {
    id: "wc_3",
    icon: "CheckCircle",
    title: "Continuous Tracking",
    description: "Our coordinators track vacancies, document queries, and spot round announcements 24/7 during rounds.",
    display_order: 3,
    enabled: true
  }
];

const DEFAULT_STUDENT_BENEFITS: StudentBenefitCard[] = [
  {
    id: "sb_1",
    icon: "Award",
    title: "Complete Cutoff Clarity",
    description: "Get access to our detailed college closing rank list organized by category, round, and quota.",
    display_order: 1
  },
  {
    id: "sb_2",
    icon: "RefreshCw",
    title: "Priority Entry Protection",
    description: "Our experts lock your choices screen-by-screen, preventing manual spelling or row errors.",
    display_order: 2
  },
  {
    id: "sb_3",
    icon: "ShieldCheck",
    title: "Dedicated Whatsapp Support",
    description: "Get direct interaction channels with mentors to resolve document verification hold-ups.",
    display_order: 3
  }
];

const DEFAULT_CONTACT_PAGE: ContactPageSettings = {
  hero_title: "Contact Sagar Sir & Team",
  hero_subtitle: "Get in touch with us for immediate counselling queries",
  hero_description: "Have general queries regarding documents, schedules, or refund rules? Send us a direct message below.",
  hero_bg_image: "https://images.unsplash.com/photo-1521791136368-1a46827d0adb?auto=format&fit=crop&q=80&w=1200",
  coordinator_name: "Sagar Sir & Coordinators",
  coordinator_phone: "+91 87221 97924",
  coordinator_whatsapp: "918722197924",
  coordinator_email: "support@rxmedvision.com",
  office_address: "Bengaluru, Karnataka, India",
  consultation_hub: "Consultation Desk, Bengaluru",
  office_timing: "9:00 AM to 8:00 PM IST (Monday to Saturday)",
  cta_heading: "Looking for Instant Cutoff Redirection?",
  cta_description: "Choose from our guided counseling plans to secure an instant direct counselor slot on WhatsApp.",
  cta_whatsapp_enabled: true,
  cta_enquiry_enabled: true,
  cta_bg_image: "https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&q=80&w=1200",
  maps_embed: `<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.917415136458!2d77.5924294!3d12.9772306!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae1672f10b2ebb%3A0x600b4b10fa9be1c!2sBengaluru%2C%20Karnataka%20560001!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin" width="100%" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`,
  maps_lat: "12.9772306",
  maps_lng: "77.5924294",
  maps_zoom: 12,
  seo: {
    seo_title: "Contact Us | RX MED VISION - Connect with Sagar Sir",
    meta_description: "Contact RX MED VISION for direct counselor hotline support, email helpdesk, or submit an online enquiry for instant NEET, KCET, COMEDK guidance.",
    keywords: "contact rx med vision, sagar sir phone number, neet counseling helpdesk, kcet counseling help",
    canonical_url: "https://rxmedvision.com/contact",
    og_image: "https://images.unsplash.com/photo-1521791136368-1a46827d0adb?auto=format&fit=crop&q=80&w=1200"
  }
};

const DEFAULT_CONTACT_CARDS: ContactCard[] = [
  {
    id: "cc_1",
    icon: "Phone",
    title: "Call Support",
    description: "+91 87221 97924",
    link: "tel:+918722197924",
    display_order: 1
  },
  {
    id: "cc_2",
    icon: "Mail",
    title: "Email Desk",
    description: "support@rxmedvision.com",
    link: "mailto:support@rxmedvision.com",
    display_order: 2
  },
  {
    id: "cc_3",
    icon: "MessageSquare",
    title: "WhatsApp Support",
    description: "Chat instantly with senior mentors",
    link: "https://wa.me/918722197924",
    display_order: 3
  },
  {
    id: "cc_4",
    icon: "MapPin",
    title: "Location",
    description: "Bengaluru, Karnataka, India",
    link: "https://maps.google.com",
    display_order: 4
  }
];

const DEFAULT_CONTACT_FORM: ContactFormSettings = {
  name_label: "Full Name",
  name_placeholder: "e.g. Aditi Sharma",
  name_required: true,
  phone_label: "Phone / WhatsApp",
  phone_placeholder: "e.g. +91 98765 43210",
  phone_required: true,
  email_label: "Email Address",
  email_placeholder: "e.g. aditi@gmail.com",
  email_required: true,
  message_label: "Your Message / Query",
  message_placeholder: "Describe your counselling, exam results, state category quota, or desired course details in depth.",
  message_required: true,
  success_message: "Thank you for reaching out. We have logged your enquiry. Our senior coordinator will call or email you within 24 business hours to address your counseling query.",
  failure_message: "Something went wrong while submitting your query. Please try again.",
  submit_button_text: "Submit Enquiry Form",
  privacy_consent_label: "By clicking submit, you authorize RX MED VISION coordinators to securely review your profile and contact you on phone/email for query analysis.",
  privacy_consent_enabled: true,
  name_enabled: true,
  phone_enabled: true,
  email_enabled: true,
  message_enabled: true
};

const DEFAULT_NAVIGATION_MENU: NavigationMenuItem[] = [
  { id: "nav_1", name: "Home", path: "/", enabled: true, display_order: 1 },
  { id: "nav_2", name: "Free PDFs", path: "/free-pdfs", enabled: true, display_order: 2 },
  { id: "nav_3", name: "Paid PDFs", path: "/paid-pdfs", enabled: true, display_order: 3 },
  { id: "nav_4", name: "YouTube Videos", path: "/videos", enabled: true, display_order: 4 },
  { id: "nav_5", name: "About Us", path: "/about", enabled: true, display_order: 5 },
  { id: "nav_6", name: "Contact Us", path: "/contact", enabled: true, display_order: 6 }
];

const DEFAULT_HEADER_SETTINGS: HeaderSettings = {
  logo: "🩺",
  website_name: "RX MED VISION",
  tagline: "Medical Education Expert",
  login_button_text: "Login",
  header_bg_color: "#ffffff",
  header_text_color: "#0f172a",
  sticky_header: true,
  transparent_header: false,
  mobile_menu_enabled: true
};

const DEFAULT_ANNOUNCEMENT_SETTINGS: AnnouncementSettings = {
  message: "🔥 NEET UG 2026 Counselling Registrations are LIVE! Grab our Premium Guidance plan now to ensure 100% seat optimization. Limited slots available! 🔥",
  bg_color: "#1e293b",
  text_color: "#ffffff",
  speed: 15,
  enabled: true,
  priority: "high",
  start_date: new Date().toISOString().split('T')[0],
  end_date: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0]
};

export const DEFAULT_FOOTER_COMPANY: FooterCompany = {
  id: 'single',
  logo: '🩺',
  name: 'RX MED VISION',
  tagline: 'Medical Education Expert',
  description: "RX MED VISION is India's premier digital medical counselling consultancy and educational resources platform. Led by Sagar Sir and a core team of top senior medical counsellors, we have helped thousands of students decode KCET, COMEDK, and NEET UG counseling complexities.",
  short_description: "India's premier digital medical counselling consultancy and educational resources platform.",
  brand_color: '#3b82f6',
  logo_size: 'md'
};

export const DEFAULT_FOOTER_CTA: FooterCTA = {
  id: 'single',
  heading: 'Have doubts regarding NEET / KCET Counselling?',
  description: "Connect with India's premium medical mentors. Fill an enquiry form or ping on WhatsApp!",
  primary_button_text: 'Submit Enquiry',
  primary_button_url: '/contact',
  secondary_button_text: 'Chat on WhatsApp',
  secondary_button_url: 'https://wa.me/918722197924',
  background_color: '#020617',
  button_colors: 'blue',
  enabled: true
};

export const DEFAULT_FOOTER_LINKS: FooterLink[] = [
  { id: 'fl_1', title: 'Browse Premium Plans', url: '/#plans', enabled: true, display_order: 1 },
  { id: 'fl_2', title: 'Free Study Resources', url: '/free-pdfs', enabled: true, display_order: 2 },
  { id: 'fl_3', title: 'Premium Cutoff Books', url: '/paid-pdfs', enabled: true, display_order: 3 },
  { id: 'fl_4', title: 'Mentorship Videos', url: '/#youtube', enabled: true, display_order: 4 },
  { id: 'fl_5', title: 'About Us', url: '/about', enabled: true, display_order: 5 }
];

export const DEFAULT_FOOTER_POLICY_LINKS: FooterPolicyLink[] = [
  { id: 'pl_1', title: 'Privacy Policy', url: '/about#privacy', enabled: true, display_order: 1 },
  { id: 'pl_2', title: 'Refund Policy', url: '/about#refund', enabled: true, display_order: 2 },
  { id: 'pl_3', title: 'Terms & Conditions', url: '/about#terms', enabled: true, display_order: 3 },
  { id: 'pl_4', title: '24/7 Helpline Enquiry', url: '/contact', enabled: true, display_order: 4 }
];

export const DEFAULT_FOOTER_SUPPORT: FooterSupport = {
  id: 'single',
  phone_number: '+91 87221 97924',
  phone_enabled: true,
  whatsapp_number: '918722197924',
  whatsapp_enabled: true,
  support_email: 'support@rxmedvision.com',
  email_enabled: true,
  office_address: 'Bengaluru, Karnataka, India',
  address_enabled: true,
  consultation_hub: 'Consultation Desk, Bengaluru',
  hub_enabled: true,
  working_hours: '9:00 AM to 8:00 PM IST (Monday to Saturday)',
  hours_enabled: true
};

export const DEFAULT_FOOTER_SOCIAL_LINKS: FooterSocialLink[] = [
  { id: 'sl_1', platform: 'YouTube', icon: 'Youtube', url: 'https://youtube.com/@rxmedvision', enabled: true, open_in_new_tab: true, display_order: 1 },
  { id: 'sl_2', platform: 'Instagram', icon: 'Instagram', url: 'https://instagram.com/rxmedvision', enabled: true, open_in_new_tab: true, display_order: 2 },
  { id: 'sl_3', platform: 'Facebook', icon: 'Facebook', url: 'https://facebook.com/rxmedvision', enabled: true, open_in_new_tab: true, display_order: 3 },
  { id: 'sl_4', platform: 'Telegram', icon: 'Send', url: 'https://t.me/rxmedvision', enabled: true, open_in_new_tab: true, display_order: 4 },
  { id: 'sl_5', platform: 'LinkedIn', icon: 'Linkedin', url: 'https://linkedin.com/company/rxmedvision', enabled: true, open_in_new_tab: true, display_order: 5 },
  { id: 'sl_6', platform: 'Twitter/X', icon: 'Twitter', url: 'https://twitter.com/rxmedvision', enabled: true, open_in_new_tab: true, display_order: 6 },
  { id: 'sl_7', platform: 'Website', icon: 'Globe', url: 'https://rxmedvision.com', enabled: true, open_in_new_tab: true, display_order: 7 }
];

export const DEFAULT_FOOTER_BOTTOM_TAGS: FooterBottomTag[] = [
  { id: 'bt_1', text: 'Designed for Medical Aspirants', display_order: 1 },
  { id: 'bt_2', text: 'Zero Errors Counseling', display_order: 2 }
];

export const DEFAULT_FOOTER_DESIGN: FooterDesignSettings = {
  id: 'single',
  color_bg: '#020617',
  color_headings: '#ffffff',
  color_description: '#94a3b8',
  color_links: '#94a3b8',
  color_hover: '#3b82f6',
  color_divider: '#0f172a',
  color_borders: '#1e293b',
  font_heading_size: 'sm',
  font_text_size: 'xs',
  font_weight: 'semibold',
  letter_spacing: 'wider',
  line_height: 'relaxed',
  spacing_top_padding: 'py-10',
  spacing_bottom_padding: 'py-6',
  spacing_column_gap: 'gap-8',
  spacing_section_gap: 'space-y-4'
};

export const DEFAULT_FOOTER_VISIBILITY: FooterVisibility = {
  id: 'single',
  enable_cta: true,
  enable_company: true,
  enable_counselling_hub: true,
  enable_policy: true,
  enable_support: true,
  enable_social: true,
  enable_copyright: true,
  enable_bottom_tags: true
};



