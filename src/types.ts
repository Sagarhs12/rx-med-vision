export type UserRole = 'super_admin' | 'admin' | 'sub_admin';
export type UserStatus = 'active' | 'disabled';
export type PDFType = 'single' | 'bundle';
export type BookingStatus = 'pending' | 'reviewed' | 'contacted' | 'completed';
export type MessageStatus = 'pending' | 'resolved';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone: string;
  status: UserStatus;
  created_at: string;
  password?: string;
}

export interface PDFProduct {
  id: string;
  title: string;
  description: string;
  type: PDFType;
  thumbnail_url: string;
  price: number;
  old_price: number;
  discount: number;
  featured: boolean;
  storage_path: string;
  created_at: string;
  // Extended fields for RX MED VISION Prompt 2
  subtitle?: string;
  category?: string;
  course?: string;
  tags?: string[];
  seo_title?: string;
  seo_description?: string;
  display_order?: number;
  status?: 'draft' | 'published' | 'archived';
  downloads_count?: number;
  publish_date?: string;
  preview_images?: string[];
  best_seller?: boolean;
  pdfs_included?: string[]; // PDF IDs included in this bundle
  savings?: number;
  drive_view_link?: string; // Google Drive link of view-only PDF
}

export interface PDFBundleItem {
  id: string;
  bundle_id: string;
  pdf_id: string;
}

export interface CounsellingPlan {
  id: string;
  name: string;
  badge: string;
  price: number;
  included_features: string[];
  excluded_features: string[];
  best_for: string;
  display_order: number;
  // Extended fields for RX MED VISION Prompt 2
  subtitle?: string;
  discount?: number;
  button_text?: string;
  featured?: boolean;
  popular?: boolean;
  recommended?: boolean;
  status?: 'draft' | 'published' | 'archived';
}

export interface BookingRequest {
  id: string;
  student_name: string;
  email: string;
  phone: string;
  selected_plan: string;
  exam: string;
  rank: string;
  marks: string;
  category: string;
  preferred_course: string;
  preferred_college: string;
  question: string;
  status: BookingStatus;
  admin_notes: string;
  created_at: string;
  // Extended fields for RX MED VISION Prompt 2
  preferred_time_slot?: string;
  payment_status?: 'pending' | 'completed' | 'failed' | 'refunded';
  assigned_counselor?: string;
  notes?: string;
  comments?: string[]; // internal counselor discussion timeline
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: MessageStatus;
  created_at: string;
}

export interface Announcement {
  id: string;
  message: string;
  enabled: boolean;
  speed: number; // in seconds or animation speed
}

export interface WebsiteSettings {
  id: string;
  website_name: string;
  logo: string;
  favicon: string;
  hero_title: string;
  hero_description: string;
  tagline: string;
  about: string;
  contact_email: string;
  contact_phone: string;
  whatsapp_number: string;
  youtube: string;
  facebook: string;
  instagram: string;
  telegram: string;
  linkedin: string;
  twitter: string;
  privacy_policy: string;
  refund_policy: string;
  terms: string;
  // Branding assets, colors, fonts
  primary_color?: string;
  secondary_color?: string;
  font_sans?: string;
  font_display?: string;
}

export interface YouTubeChannelInfo {
  channel_name: string;
  channel_url: string;
  channel_handle: string;
  channel_id: string;
  logo: string;
  banner: string;
  description: string;
  btn_enabled: boolean;
  btn_text: string;
  btn_color: string;
  btn_icon: string;
  open_new_tab: boolean;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  youtube_url: string;
  embed_url: string;
  thumbnail: string;
  description: string;
  category: string;
  tags: string[];
  featured: boolean;
  pinned: boolean;
  is_short: boolean;
  status: 'draft' | 'published';
  publish_date: string;
  display_order: number;
}

export interface HomepageSection {
  id: string;
  name: string;
  label: string;
  enabled: boolean;
  display_order: number;
}

// ==========================================
// APPROVAL WORKFLOW & CHANGE MANAGEMENT TYPES
// ==========================================

export type ApprovalModule =
  | 'website_settings'
  | 'homepage_content'
  | 'hero_banner'
  | 'pdf_products'
  | 'pdf_bundles'
  | 'counselling_plans'
  | 'contact_details'
  | 'announcements'
  | 'seo_settings'
  | 'branding'
  | 'feature_flags'
  | 'youtube_videos'
  | 'youtube_channel'
  | 'homepage_sections'
  | 'about_page'
  | 'contact_page'
  | 'navigation_menu';

export type DraftStatus =
  | 'draft'
  | 'pending_review'
  | 'approved'
  | 'rejected'
  | 'published'
  | 'archived';

export interface ApprovalWorkflowConfig {
  id: string;
  module_approvals: Record<ApprovalModule, boolean>;
  require_approval_all: boolean;
  auto_publish_trusted: boolean;
  enable_version_history: boolean;
  max_versions: number;
  require_comment_rejection: boolean;
  require_comment_approval: boolean;
  enable_scheduled_publishing: boolean;
}

export interface AdminPermissions {
  id: string; // user_id
  email: string;
  name: string;
  role: UserRole;
  permissions: {
    [key: string]: any;
    // Backwards compatible fields
    view?: boolean;
    create?: boolean;
    edit?: boolean;
    delete?: boolean;
    approve?: boolean;
    publish?: boolean;

    // Module Based Permissions
    dashboard?: {
      view_dashboard: boolean;
    };
    website_management?: {
      view_website: boolean;
      edit_website: boolean;
      manage_homepage: boolean;
      manage_hero_banner: boolean;
      manage_footer: boolean;
      manage_about: boolean;
      manage_contact: boolean;
      manage_quick_links: boolean;
      manage_branding: boolean;
      manage_seo: boolean;
      publish_website: boolean;
    };
    free_pdfs?: {
      view: boolean;
      upload: boolean;
      edit: boolean;
      delete: boolean;
      publish: boolean;
      feature: boolean;
    };
    paid_pdfs?: {
      view: boolean;
      upload: boolean;
      edit: boolean;
      delete: boolean;
      publish: boolean;
      feature: boolean;
    };
    pdf_bundles?: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
      publish: boolean;
      feature: boolean;
    };
    youtube_management?: {
      view_videos: boolean;
      add_videos: boolean;
      edit_videos: boolean;
      delete_videos: boolean;
      publish_videos: boolean;
      feature_videos: boolean;
      change_channel_info: boolean;
      change_homepage_button: boolean;
      manage_playlist: boolean;
      manage_shorts: boolean;
    };
    counselling_plans?: {
      view: boolean;
      add: boolean;
      edit: boolean;
      delete: boolean;
      publish: boolean;
      feature: boolean;
    };
    booking_requests?: {
      view: boolean;
      update_status: boolean;
      export: boolean;
      delete: boolean;
    };
    message_enquiries?: {
      view: boolean;
      reply: boolean;
      close: boolean;
      delete: boolean;
    };
    reports?: {
      view: boolean;
      export_csv: boolean;
      export_excel: boolean;
      print: boolean;
    };
    admin_management?: {
      view_admins: boolean;
      create_admin: boolean;
      edit_admin: boolean;
      delete_admin: boolean;
      reset_password: boolean;
      disable_account: boolean;
      enable_account: boolean;
      assign_permissions: boolean;
    };
    website_settings?: {
      view: boolean;
      edit: boolean;
      publish: boolean;
    };
    advanced_settings?: {
      view: boolean;
      edit: boolean;
    };
  };
}

export interface ContentDraft {
  id: string;
  module: ApprovalModule;
  item_id?: string; // empty for new items
  title: string;
  requested_by_id: string;
  requested_by_name: string;
  created_at: string;
  updated_at: string;
  status: DraftStatus;
  current_data: any; // null if brand new
  proposed_data: any;
  priority: 'low' | 'medium' | 'high';
  scheduled_publish_time?: string;
  comments?: string;
}

export interface ContentVersion {
  id: string;
  module: ApprovalModule;
  item_id?: string;
  version_number: number;
  previous_data: any;
  new_data: any;
  changed_by_id: string;
  changed_by_name: string;
  approved_by_id?: string;
  approved_by_name?: string;
  published_by_id: string;
  published_by_name: string;
  created_at: string;
  reason: string;
}

export interface ApprovalComment {
  id: string;
  draft_id: string;
  author_id: string;
  author_name: string;
  author_role: UserRole;
  comment: string;
  created_at: string;
  type: 'general' | 'rejection_reason' | 'change_request' | 'approval_reason';
}

export interface NotificationLog {
  id: string;
  recipient_id: string; // user id or 'all_admins'
  recipient_name?: string;
  sender_id: string;
  sender_name: string;
  title: string;
  message: string;
  draft_id?: string;
  status: 'unread' | 'read';
  created_at: string;
}

export interface CustomRole {
  id: string;
  name: string;
  description: string;
  is_system: boolean;
  permissions: any;
  created_at: string;
}

export interface PermissionTemplate {
  id: string;
  name: string;
  description: string;
  permissions: any;
  created_at: string;
}

export interface TemporaryPermission {
  id: string;
  user_id: string;
  module: string;
  action: string;
  granted_by: string;
  granted_by_name: string;
  duration_type: '1_hour' | '1_day' | '7_days' | '30_days' | 'custom';
  expires_at: string;
  created_at: string;
}

export interface DetailedAuditLog {
  id: string;
  actor_id: string;
  actor_name: string;
  action_type: 'permission_granted' | 'permission_removed' | 'role_changed' | 'permissions_copied' | 'temporary_granted' | 'temporary_expired' | 'approval_action' | 'publish_action';
  target_user_id: string;
  target_user_name: string;
  module: string;
  permission: string;
  old_value: any;
  new_value: any;
  ip_address: string;
  timestamp: string;
}

export interface WhyChooseCard {
  id: string;
  icon: string;
  title: string;
  description: string;
  display_order: number;
  enabled: boolean;
}

export interface StudentBenefitCard {
  id: string;
  icon: string;
  title: string;
  description: string;
  display_order: number;
  enabled?: boolean;
}

export interface PageSEO {
  seo_title: string;
  meta_description: string;
  keywords: string;
  canonical_url: string;
  og_image: string;
}

export interface AboutProfile {
  id: string;
  name: string;
  designation: string;
  image: string;
  enabled: boolean;
  display_order: number;
}

export interface AboutPageSettings {
  // Hero
  hero_title: string;
  hero_subtitle: string;
  hero_bg_image: string;
  hero_description: string;
  hero_button_text: string;
  hero_button_link: string;
  hero_enabled: boolean;
  // Story
  story_title: string;
  story_subtitle: string;
  story_description: string;
  story_company_image: string;
  story_founder_image: string;
  story_founder_name: string;
  story_founder_designation: string;
  years_active_text?: string;
  profiles?: AboutProfile[];
  // Mission & Vision
  mission_title: string;
  mission_description: string;
  mission_icon: string;
  vision_title: string;
  vision_description: string;
  vision_icon: string;
  // Policies
  privacy_policy: string;
  refund_policy: string;
  terms_conditions: string;
  // CTA
  cta_heading: string;
  cta_description: string;
  cta_enquiry_button_text: string;
  cta_whatsapp_button_text: string;
  cta_button_colors: string;
  cta_bg_image: string;
  cta_enabled: boolean;
  // SEO
  seo: PageSEO;
}

export interface ContactCard {
  id: string;
  icon: string;
  title: string;
  description: string;
  link: string;
  display_order: number;
  enabled?: boolean;
}

export interface ContactFormSettings {
  name_label: string;
  name_placeholder: string;
  name_required: boolean;
  phone_label: string;
  phone_placeholder: string;
  phone_required: boolean;
  email_label: string;
  email_placeholder: string;
  email_required: boolean;
  message_label: string;
  message_placeholder: string;
  message_required: boolean;
  success_message: string;
  failure_message: string;
  submit_button_text: string;
  privacy_consent_label: string;
  privacy_consent_enabled: boolean;
  name_enabled: boolean;
  phone_enabled: boolean;
  email_enabled: boolean;
  message_enabled: boolean;
}

export interface ContactPageSettings {
  // Hero
  hero_title: string;
  hero_subtitle: string;
  hero_description: string;
  hero_bg_image: string;
  // Coordinator
  coordinator_name: string;
  coordinator_phone: string;
  coordinator_whatsapp: string;
  coordinator_email: string;
  office_address: string;
  consultation_hub: string;
  office_timing: string;
  // CTA
  cta_heading: string;
  cta_description: string;
  cta_whatsapp_enabled: boolean;
  cta_enquiry_enabled: boolean;
  cta_bg_image: string;
  // Google Maps
  maps_embed: string;
  maps_lat: string;
  maps_lng: string;
  maps_zoom: number;
  // SEO
  seo: PageSEO;
}

export interface NavigationMenuItem {
  id: string;
  name: string;
  path: string;
  enabled: boolean;
  display_order: number;
}

export interface HeaderSettings {
  logo: string;
  website_name: string;
  tagline: string;
  login_button_text: string;
  header_bg_color: string;
  header_text_color: string;
  sticky_header: boolean;
  transparent_header: boolean;
  mobile_menu_enabled: boolean;
}

export interface AnnouncementSettings {
  message: string;
  bg_color: string;
  text_color: string;
  speed: number;
  enabled: boolean;
  start_date?: string;
  end_date?: string;
  priority?: 'low' | 'medium' | 'high';
  messages?: string[];
}

export interface FooterCompany {
  id: string;
  logo: string;
  name: string;
  tagline: string;
  description: string;
  short_description: string;
  brand_color: string;
  logo_size: string;
}

export interface FooterCTA {
  id: string;
  heading: string;
  description: string;
  primary_button_text: string;
  primary_button_url: string;
  secondary_button_text: string;
  secondary_button_url: string;
  background_color: string;
  button_colors: string;
  enabled: boolean;
}

export interface FooterLink {
  id: string;
  title: string;
  url: string;
  enabled: boolean;
  display_order: number;
}

export interface FooterPolicyLink {
  id: string;
  title: string;
  url: string;
  enabled: boolean;
  display_order: number;
}

export interface FooterSupport {
  id: string;
  phone_number: string;
  phone_enabled: boolean;
  whatsapp_number: string;
  whatsapp_enabled: boolean;
  support_email: string;
  email_enabled: boolean;
  office_address: string;
  address_enabled: boolean;
  consultation_hub: string;
  hub_enabled: boolean;
  working_hours: string;
  hours_enabled: boolean;
}

export interface FooterSocialLink {
  id: string;
  platform: string;
  icon: string;
  url: string;
  enabled: boolean;
  open_in_new_tab: boolean;
  display_order: number;
}

export interface FooterBottomTag {
  id: string;
  text: string;
  display_order: number;
}

export interface FooterDesignSettings {
  id: string;
  color_bg: string;
  color_headings: string;
  color_description: string;
  color_links: string;
  color_hover: string;
  color_divider: string;
  color_borders: string;
  font_heading_size: string;
  font_text_size: string;
  font_weight: string;
  letter_spacing: string;
  line_height: string;
  spacing_top_padding: string;
  spacing_bottom_padding: string;
  spacing_column_gap: string;
  spacing_section_gap: string;
}

export interface FooterVisibility {
  id: string;
  enable_cta: boolean;
  enable_company: boolean;
  enable_counselling_hub: boolean;
  enable_policy: boolean;
  enable_support: boolean;
  enable_social: boolean;
  enable_copyright: boolean;
  enable_bottom_tags: boolean;
}

export interface FooterSettings {
  company: FooterCompany;
  cta: FooterCTA;
  links: FooterLink[];
  policy_links: FooterPolicyLink[];
  support: FooterSupport;
  social_links: FooterSocialLink[];
  bottom_tags: FooterBottomTag[];
  design: FooterDesignSettings;
  visibility: FooterVisibility;
  copyright: string;
}


